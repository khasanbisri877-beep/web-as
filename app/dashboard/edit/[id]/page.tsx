'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Project, Purchase } from '@/lib/types';
import { formatDateInput, parseRupiahInput, formatRupiah } from '@/lib/utils';
import { ArrowLeft, Upload, Trash2 } from 'lucide-react';
import Navbar from '@/components/Navbar';
import GlassCard from '@/components/GlassCard';
import Button from '@/components/Button';
import Input from '@/components/Input';

export default function EditPurchasePage() {
  const router = useRouter();
  const params = useParams();
  const supabase = createClient();
  
  const [purchase, setPurchase] = useState<Purchase | null>(null);
  const [namaBarang, setNamaBarang] = useState('');
  const [projectId, setProjectId] = useState('');
  const [jumlah, setJumlah] = useState('1');
  const [harga, setHarga] = useState('');
  const [tanggal, setTanggal] = useState(formatDateInput(new Date().toISOString()));
  const [foto, setFoto] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, [params.id]);

  const loadData = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Load purchase
      const { data: purchaseData, error: purchaseError } = await supabase
        .from('purchases')
        .select('*')
        .eq('id', params.id)
        .eq('user_id', user.id)
        .single();

      if (purchaseError) throw purchaseError;

      setPurchase(purchaseData);
      setNamaBarang(purchaseData.nama_barang);
      setProjectId(purchaseData.project_id);
      setJumlah(purchaseData.jumlah.toString());
      setHarga(purchaseData.harga.toString());
      setTanggal(formatDateInput(purchaseData.tanggal));
      setFotoPreview(purchaseData.foto_url);

      // Load projects
      const { data: projectsData } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('name');

      if (projectsData) {
        setProjects(projectsData);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load purchase');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFoto(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setFotoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleHargaChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    const numericValue = parseRupiahInput(value);
    setHarga(numericValue.toString());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      let fotoUrl = purchase?.foto_url || '';

      // Upload new photo if changed
      if (foto) {
        const fileExt = foto.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;
        
        const { error: uploadError } = await supabase.storage
          .from('purchase-photos')
          .upload(fileName, foto);

        if (uploadError) throw uploadError;

        const { data: { publicUrl } } = supabase.storage
          .from('purchase-photos')
          .getPublicUrl(fileName);

        fotoUrl = publicUrl;

        // Delete old photo
        if (purchase?.foto_url) {
          const oldPath = purchase.foto_url.split('/purchase-photos/')[1];
          if (oldPath) {
            await supabase.storage.from('purchase-photos').remove([oldPath]);
          }
        }
      }

      // Update purchase
      const { error: updateError } = await supabase
        .from('purchases')
        .update({
          project_id: projectId,
          nama_barang: namaBarang,
          jumlah: parseInt(jumlah),
          harga: parseInt(harga),
          foto_url: fotoUrl,
          tanggal: tanggal,
        })
        .eq('id', params.id)
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to update purchase');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this purchase?')) return;

    setDeleting(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // Delete photo from storage
      if (purchase?.foto_url) {
        const path = purchase.foto_url.split('/purchase-photos/')[1];
        if (path) {
          await supabase.storage.from('purchase-photos').remove([path]);
        }
      }

      // Delete purchase
      const { error } = await supabase
        .from('purchases')
        .delete()
        .eq('id', params.id)
        .eq('user_id', user.id);

      if (error) throw error;

      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to delete purchase');
      setDeleting(false);
    }
  };

  if (!purchase) {
    return (
      <>
        <Navbar />
        <div className="min-h-screen pt-24 flex items-center justify-center">
          <div className="w-12 h-12 border-4 border-neon-blue/30 border-t-neon-blue rounded-full animate-spin" />
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      
      <div className="min-h-screen pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-2xl">
          <Button
            variant="secondary"
            onClick={() => router.back()}
            className="mb-6 flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>

          <GlassCard>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent mb-6">
              Edit Purchase
            </h1>

            {error && (
              <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <Input
                label="Item Name"
                type="text"
                value={namaBarang}
                onChange={(e) => setNamaBarang(e.target.value)}
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Project
                </label>
                <select
                  value={projectId}
                  onChange={(e) => setProjectId(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 transition-all"
                  required
                >
                  <option value="">Select Project</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Quantity"
                  type="number"
                  min="1"
                  value={jumlah}
                  onChange={(e) => setJumlah(e.target.value)}
                  required
                />
                
                <div>
                  <Input
                    label="Price (IDR)"
                    type="text"
                    value={harga ? formatRupiah(parseInt(harga)).replace('Rp', '').trim() : ''}
                    onChange={handleHargaChange}
                    required
                  />
                  {harga && (
                    <p className="mt-1 text-sm text-gray-400">
                      {formatRupiah(parseInt(harga))}
                    </p>
                  )}
                </div>
              </div>

              <Input
                label="Date"
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                required
              />

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Photo
                </label>
                
                {fotoPreview && (
                  <div className="mb-4">
                    <img
                      src={fotoPreview}
                      alt="Preview"
                      className="w-full h-64 object-cover rounded-xl"
                    />
                  </div>
                )}

                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-neon-blue transition-colors bg-white/5">
                  <Upload className="w-8 h-8 text-gray-400 mb-2" />
                  <span className="text-gray-400 text-sm">
                    {foto ? 'New photo selected' : 'Click to change photo'}
                  </span>
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={handleFileChange}
                  />
                </label>
              </div>

              {harga && jumlah && (
                <div className="p-4 bg-neon-blue/10 border border-neon-blue/30 rounded-xl">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-300">Total Amount:</span>
                    <span className="text-2xl font-bold text-neon-blue">
                      {formatRupiah(parseInt(jumlah) * parseInt(harga))}
                    </span>
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <Button type="submit" className="flex-1" isLoading={loading}>
                  Update Purchase
                </Button>
                <Button
                  type="button"
                  variant="danger"
                  onClick={handleDelete}
                  isLoading={deleting}
                  className="flex items-center gap-2"
                >
                  <Trash2 className="w-4 h-4" />
                  Delete
                </Button>
              </div>
            </form>
          </GlassCard>
        </div>
      </div>
    </>
  );
}
