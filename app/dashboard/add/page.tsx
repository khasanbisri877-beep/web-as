'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Project } from '@/lib/types';
import { formatDateInput, parseRupiahInput, formatRupiah } from '@/lib/utils';
import { ArrowLeft, Upload, Plus } from 'lucide-react';
import Navbar from '@/components/Navbar';
import GlassCard from '@/components/GlassCard';
import Button from '@/components/Button';
import Input from '@/components/Input';

export default function AddPurchasePage() {
  const router = useRouter();
  const supabase = createClient();
  
  const [namaBarang, setNamaBarang] = useState('');
  const [projectId, setProjectId] = useState('');
  const [newProjectName, setNewProjectName] = useState('');
  const [jumlah, setJumlah] = useState('1');
  const [harga, setHarga] = useState('');
  const [tanggal, setTanggal] = useState(formatDateInput(new Date().toISOString()));
  const [foto, setFoto] = useState<File | null>(null);
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showNewProject, setShowNewProject] = useState(false);

  useEffect(() => {
    loadProjects();
  }, []);

  const loadProjects = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('name');

      if (data) {
        setProjects(data);
        if (data.length > 0 && !projectId) {
          setProjectId(data[0].id);
        }
      }
    } catch (err) {
      console.error('Error loading projects:', err);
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

      if (!foto) {
        throw new Error('Photo is required');
      }

      let finalProjectId = projectId;

      // Create new project if needed
      if (showNewProject && newProjectName.trim()) {
        const { data: newProject, error: projectError } = await supabase
          .from('projects')
          .insert({
            user_id: user.id,
            name: newProjectName.trim(),
          })
          .select()
          .single();

        if (projectError) throw projectError;
        finalProjectId = newProject.id;
      }

      if (!finalProjectId) {
        throw new Error('Please select or create a project');
      }

      // Upload photo to Supabase Storage
      const fileExt = foto.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;
      
      const { error: uploadError } = await supabase.storage
        .from('purchase-photos')
        .upload(fileName, foto);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('purchase-photos')
        .getPublicUrl(fileName);

      // Insert purchase
      const { error: insertError } = await supabase
        .from('purchases')
        .insert({
          user_id: user.id,
          project_id: finalProjectId,
          nama_barang: namaBarang,
          jumlah: parseInt(jumlah),
          harga: parseInt(harga),
          foto_url: publicUrl,
          tanggal: tanggal,
        });

      if (insertError) throw insertError;

      router.push('/dashboard');
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Failed to add purchase');
    } finally {
      setLoading(false);
    }
  };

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
              Add New Purchase
            </h1>

            {error && (
              <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Item Name */}
              <Input
                label="Item Name"
                type="text"
                value={namaBarang}
                onChange={(e) => setNamaBarang(e.target.value)}
                placeholder="e.g., Cement, Bricks, Tools"
                required
              />

              {/* Project Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Project
                </label>
                
                {!showNewProject ? (
                  <div className="space-y-2">
                    <select
                      value={projectId}
                      onChange={(e) => setProjectId(e.target.value)}
                      className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 transition-all"
                      required={!showNewProject}
                    >
                      <option value="">Select Project</option>
                      {projects.map((project) => (
                        <option key={project.id} value={project.id}>
                          {project.name}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setShowNewProject(true)}
                      className="text-neon-blue text-sm hover:underline flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" />
                      Create New Project
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Input
                      type="text"
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                      placeholder="New project name"
                      required={showNewProject}
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setShowNewProject(false);
                        setNewProjectName('');
                      }}
                      className="text-gray-400 text-sm hover:underline"
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>

              {/* Quantity and Price */}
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
                    placeholder="0"
                    required
                  />
                  {harga && (
                    <p className="mt-1 text-sm text-gray-400">
                      {formatRupiah(parseInt(harga))}
                    </p>
                  )}
                </div>
              </div>

              {/* Date */}
              <Input
                label="Date"
                type="date"
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                required
              />

              {/* Photo Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Photo (Required)
                </label>
                
                {fotoPreview ? (
                  <div className="relative">
                    <img
                      src={fotoPreview}
                      alt="Preview"
                      className="w-full h-64 object-cover rounded-xl"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setFoto(null);
                        setFotoPreview(null);
                      }}
                      className="absolute top-2 right-2 px-3 py-1 bg-red-500 text-white rounded-lg text-sm hover:bg-red-600"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <label className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed border-white/20 rounded-xl cursor-pointer hover:border-neon-blue transition-colors bg-white/5">
                    <Upload className="w-12 h-12 text-gray-400 mb-2" />
                    <span className="text-gray-400">Click to upload photo</span>
                    <span className="text-gray-500 text-sm mt-1">PNG, JPG up to 10MB</span>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleFileChange}
                      required
                    />
                  </label>
                )}
              </div>

              {/* Total Display */}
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

              {/* Submit Button */}
              <Button type="submit" className="w-full" isLoading={loading}>
                Add Purchase
              </Button>
            </form>
          </GlassCard>
        </div>
      </div>
    </>
  );
}
