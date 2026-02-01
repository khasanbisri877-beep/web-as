'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { Purchase, Project, PurchaseWithProject } from '@/lib/types';
import { formatRupiah, formatDate, formatDateInput } from '@/lib/utils';
import { Plus, Filter, Calendar, Package, DollarSign, FileText, Share2, Image as ImageIcon, Search } from 'lucide-react';
import Navbar from '@/components/Navbar';
import GlassCard from '@/components/GlassCard';
import Button from '@/components/Button';
import Input from '@/components/Input';
import Modal from '@/components/Modal';
import jsPDF from 'jspdf';

interface DashboardStats {
  totalItems: number;
  totalSpent: number;
  projectBreakdown: { projectName: string; total: number; items: number }[];
}

export default function DashboardPage() {
  const router = useRouter();
  const supabase = createClient();
  const [purchases, setPurchases] = useState<PurchaseWithProject[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalItems: 0,
    totalSpent: 0,
    projectBreakdown: [],
  });
  const [selectedDate, setSelectedDate] = useState(formatDateInput(new Date().toISOString()));
  const [selectedProject, setSelectedProject] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedPurchase, setSelectedPurchase] = useState<PurchaseWithProject | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [selectedDate, selectedProject, searchQuery]);

  const loadData = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        router.push('/login');
        return;
      }

      // Load projects
      const { data: projectsData } = await supabase
        .from('projects')
        .select('*')
        .eq('user_id', user.id)
        .order('name');

      if (projectsData) {
        setProjects(projectsData);
      }

      // Build query
      let query = supabase
        .from('purchases')
        .select(`
          *,
          project:projects(*)
        `)
        .eq('user_id', user.id)
        .eq('tanggal', selectedDate)
        .order('created_at', { ascending: false });

      if (selectedProject !== 'all') {
        query = query.eq('project_id', selectedProject);
      }

      if (searchQuery) {
        query = query.ilike('nama_barang', `%${searchQuery}%`);
      }

      const { data, error } = await query;

      if (error) throw error;

      const purchasesWithProject = (data || []).map((p: any) => ({
        ...p,
        project: p.project,
      }));

      setPurchases(purchasesWithProject);
      calculateStats(purchasesWithProject);
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (data: PurchaseWithProject[]) => {
    const totalItems = data.reduce((sum, p) => sum + p.jumlah, 0);
    const totalSpent = data.reduce((sum, p) => sum + (p.jumlah * p.harga), 0);

    const breakdown = data.reduce((acc, p) => {
      const projectName = p.project?.name || 'Unknown';
      const existing = acc.find(item => item.projectName === projectName);
      const itemTotal = p.jumlah * p.harga;

      if (existing) {
        existing.total += itemTotal;
        existing.items += p.jumlah;
      } else {
        acc.push({ projectName, total: itemTotal, items: p.jumlah });
      }

      return acc;
    }, [] as { projectName: string; total: number; items: number }[]);

    setStats({ totalItems, totalSpent, projectBreakdown: breakdown });
  };

  const exportToPDF = () => {
    const doc = new jsPDF();
    
    doc.setFontSize(20);
    doc.text('Purchase Log Report', 20, 20);
    
    doc.setFontSize(12);
    doc.text(`Date: ${formatDate(selectedDate)}`, 20, 35);
    doc.text(`Total Items: ${stats.totalItems}`, 20, 45);
    doc.text(`Total Spent: ${formatRupiah(stats.totalSpent)}`, 20, 55);
    
    doc.setFontSize(14);
    doc.text('Project Breakdown:', 20, 70);
    
    let y = 80;
    stats.projectBreakdown.forEach((project) => {
      doc.setFontSize(10);
      doc.text(`${project.projectName}: ${formatRupiah(project.total)} (${project.items} items)`, 25, y);
      y += 10;
    });
    
    doc.setFontSize(14);
    y += 10;
    doc.text('Items:', 20, y);
    y += 10;
    
    purchases.forEach((purchase) => {
      doc.setFontSize(10);
      const text = `${purchase.nama_barang} - ${purchase.jumlah}x @ ${formatRupiah(purchase.harga)}`;
      doc.text(text, 25, y);
      y += 7;
      
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
    });
    
    doc.save(`purchase-log-${selectedDate}.pdf`);
  };

  const shareWhatsApp = () => {
    let message = `📊 *Purchase Log Report*\n`;
    message += `📅 Date: ${formatDate(selectedDate)}\n\n`;
    message += `📦 Total Items: ${stats.totalItems}\n`;
    message += `💰 Total Spent: ${formatRupiah(stats.totalSpent)}\n\n`;
    
    if (stats.projectBreakdown.length > 0) {
      message += `*Project Breakdown:*\n`;
      stats.projectBreakdown.forEach(project => {
        message += `• ${project.projectName}: ${formatRupiah(project.total)}\n`;
      });
    }
    
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  return (
    <>
      <Navbar />
      
      <div className="min-h-screen pt-24 pb-12 px-4">
        <div className="container mx-auto max-w-7xl">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-neon-blue to-neon-purple bg-clip-text text-transparent mb-2">
                Dashboard
              </h1>
              <p className="text-gray-400">Track your daily purchases</p>
            </div>
            
            <Button 
              onClick={() => router.push('/dashboard/add')}
              className="flex items-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Purchase
            </Button>
          </div>

          {/* Filters */}
          <GlassCard className="mb-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <Calendar className="inline w-4 h-4 mr-2" />
                  Date
                </label>
                <Input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <Filter className="inline w-4 h-4 mr-2" />
                  Project
                </label>
                <select
                  value={selectedProject}
                  onChange={(e) => setSelectedProject(e.target.value)}
                  className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:border-neon-blue focus:ring-2 focus:ring-neon-blue/20 transition-all"
                >
                  <option value="all">All Projects</option>
                  {projects.map((project) => (
                    <option key={project.id} value={project.id}>
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  <Search className="inline w-4 h-4 mr-2" />
                  Search Item
                </label>
                <Input
                  type="text"
                  placeholder="Search by item name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>
          </GlassCard>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <GlassCard className="text-center">
              <Package className="w-12 h-12 text-neon-blue mx-auto mb-3" />
              <div className="text-3xl font-bold text-white mb-1">
                {stats.totalItems}
              </div>
              <div className="text-gray-400">Total Items</div>
            </GlassCard>

            <GlassCard className="text-center">
              <DollarSign className="w-12 h-12 text-neon-purple mx-auto mb-3" />
              <div className="text-3xl font-bold text-white mb-1">
                {formatRupiah(stats.totalSpent)}
              </div>
              <div className="text-gray-400">Total Spent</div>
            </GlassCard>

            <GlassCard className="text-center">
              <FileText className="w-12 h-12 text-neon-pink mx-auto mb-3" />
              <div className="text-3xl font-bold text-white mb-1">
                {stats.projectBreakdown.length}
              </div>
              <div className="text-gray-400">Projects</div>
            </GlassCard>
          </div>

          {/* Project Breakdown */}
          {stats.projectBreakdown.length > 0 && (
            <GlassCard className="mb-8">
              <h2 className="text-xl font-bold text-white mb-4">Project Breakdown</h2>
              <div className="space-y-3">
                {stats.projectBreakdown.map((project, index) => (
                  <div key={index} className="flex items-center justify-between p-4 bg-white/5 rounded-xl">
                    <div>
                      <div className="font-semibold text-white">{project.projectName}</div>
                      <div className="text-sm text-gray-400">{project.items} items</div>
                    </div>
                    <div className="text-lg font-bold text-neon-blue">
                      {formatRupiah(project.total)}
                    </div>
                  </div>
                ))}
              </div>
            </GlassCard>
          )}

          {/* Export Buttons */}
          {purchases.length > 0 && (
            <div className="flex flex-wrap gap-4 mb-8">
              <Button variant="secondary" onClick={exportToPDF} className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Export PDF
              </Button>
              <Button variant="secondary" onClick={shareWhatsApp} className="flex items-center gap-2">
                <Share2 className="w-5 h-5" />
                Share WhatsApp
              </Button>
            </div>
          )}

          {/* Photo Grid */}
          {loading ? (
            <div className="text-center py-12">
              <div className="w-12 h-12 border-4 border-neon-blue/30 border-t-neon-blue rounded-full animate-spin mx-auto" />
              <p className="text-gray-400 mt-4">Loading...</p>
            </div>
          ) : purchases.length === 0 ? (
            <GlassCard className="text-center py-12">
              <ImageIcon className="w-16 h-16 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-400 text-lg mb-2">No purchases found</p>
              <p className="text-gray-500 text-sm">
                Add your first purchase to get started
              </p>
            </GlassCard>
          ) : (
            <div>
              <h2 className="text-2xl font-bold text-white mb-4">Purchase Gallery</h2>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {purchases.map((purchase) => (
                  <GlassCard
                    key={purchase.id}
                    className="cursor-pointer group overflow-hidden p-0"
                    onClick={() => setSelectedPurchase(purchase)}
                  >
                    <div className="relative aspect-square overflow-hidden">
                      <img
                        src={purchase.foto_url}
                        alt={purchase.nama_barang}
                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="absolute bottom-0 left-0 right-0 p-4">
                          <p className="text-white font-semibold truncate">
                            {purchase.nama_barang}
                          </p>
                          <p className="text-neon-blue text-sm">
                            {formatRupiah(purchase.harga)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </GlassCard>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Detail Modal */}
      <Modal
        isOpen={!!selectedPurchase}
        onClose={() => setSelectedPurchase(null)}
        title="Purchase Details"
      >
        {selectedPurchase && (
          <div className="space-y-4">
            <img
              src={selectedPurchase.foto_url}
              alt={selectedPurchase.nama_barang}
              className="w-full rounded-xl"
            />
            <div className="space-y-3">
              <div>
                <div className="text-sm text-gray-400">Item Name</div>
                <div className="text-lg font-semibold text-white">
                  {selectedPurchase.nama_barang}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Project</div>
                <div className="text-lg font-semibold text-white">
                  {selectedPurchase.project?.name || 'Unknown'}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-400">Quantity</div>
                  <div className="text-lg font-semibold text-white">
                    {selectedPurchase.jumlah}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-400">Price</div>
                  <div className="text-lg font-semibold text-neon-blue">
                    {formatRupiah(selectedPurchase.harga)}
                  </div>
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Total</div>
                <div className="text-2xl font-bold text-neon-purple">
                  {formatRupiah(selectedPurchase.jumlah * selectedPurchase.harga)}
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-400">Date</div>
                <div className="text-lg font-semibold text-white">
                  {formatDate(selectedPurchase.tanggal)}
                </div>
              </div>
            </div>
            <div className="flex gap-3 pt-4">
              <Button
                onClick={() => router.push(`/dashboard/edit/${selectedPurchase.id}`)}
                className="flex-1"
              >
                Edit
              </Button>
              <Button
                variant="secondary"
                onClick={() => setSelectedPurchase(null)}
                className="flex-1"
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
}
