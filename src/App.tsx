import React, { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from './lib/supabase';
import { SeedItem, DistributionRecord } from './types/inventory';
import Auth from './components/Auth';
import InventoryTable from './components/InventoryTable';
import SeedForm from './components/SeedForm';
import DistributionLog from './components/DistributionLog';
import DistributionForm from './components/DistributionForm';
import { 
  Sprout, 
  Plus, 
  LogOut, 
  Search, 
  LayoutDashboard, 
  Package, 
  History, 
  Settings,
  Bell,
  User,
  AlertTriangle,
  Trash2,
  Database,
  TrendingUp,
  AlertCircle,
  Send
} from 'lucide-react';
import { motion } from 'motion/react';

type View = 'dashboard' | 'inventory' | 'distribution' | 'settings';

export default function App() {
  const [session, setSession] = useState<any>(null);
  const [items, setItems] = useState<SeedItem[]>([]);
  const [distributionRecords, setDistributionRecords] = useState<DistributionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState<View>('dashboard');
  
  // Modal states
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isDistributeOpen, setIsDistributeOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SeedItem | null>(null);
  const [distributingItem, setDistributingItem] = useState<SeedItem | null>(null);
  
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isSupabaseConfigured) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (session) {
      fetchInventory();
      fetchDistributions();
    }
  }, [session]);

  const fetchInventory = async () => {
    if (!isSupabaseConfigured) return;
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('seeds')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error('Error fetching inventory:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchDistributions = async () => {
    if (!isSupabaseConfigured) return;
    try {
      const { data, error } = await supabase
        .from('distributions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDistributionRecords(data || []);
    } catch (error) {
      console.error('Error fetching distributions:', error);
    }
  };

  const handleSaveSeed = async (item: Partial<SeedItem>) => {
    try {
      if (editingItem) {
        const { error } = await supabase
          .from('seeds')
          .update(item)
          .eq('id', editingItem.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('seeds')
          .insert([item]);
        if (error) throw error;
      }
      fetchInventory();
    } catch (error) {
      console.error('Error saving seed:', error);
      throw error;
    }
  };

  const handleDistribute = async (data: any) => {
    try {
      // 1. Record distribution
      const { error: distError } = await supabase
        .from('distributions')
        .insert([data]);
      if (distError) throw distError;

      // 2. Update seed quantity
      const seed = items.find(i => i.id === data.seed_id);
      if (seed) {
        const newQuantity = seed.quantity - data.quantity;
        const newStatus = newQuantity === 0 ? 'Out of Stock' : (newQuantity < 10 ? 'Low Stock' : 'Available');
        
        const { error: seedError } = await supabase
          .from('seeds')
          .update({ 
            quantity: newQuantity,
            status: newStatus
          })
          .eq('id', data.seed_id);
        if (seedError) throw seedError;
      }

      fetchInventory();
      fetchDistributions();
    } catch (error) {
      console.error('Error distributing seed:', error);
      throw error;
    }
  };

  const handleClearAll = async () => {
    if (!confirm('CRITICAL: This will permanently delete ALL inventory and distribution records. Are you sure?')) return;
    
    setLoading(true);
    try {
      // Delete distributions first (foreign key constraint if any)
      await supabase.from('distributions').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      await supabase.from('seeds').delete().neq('id', '00000000-0000-0000-0000-000000000000');
      
      fetchInventory();
      fetchDistributions();
      alert('All data has been cleared.');
    } catch (error) {
      console.error('Error clearing data:', error);
      alert('Failed to clear data. Check console for details.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteSeed = async (id: string) => {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    try {
      const { error } = await supabase
        .from('seeds')
        .delete()
        .eq('id', id);
      if (error) throw error;
      fetchInventory();
    } catch (error) {
      console.error('Error deleting seed:', error);
    }
  };

  const filteredItems = items.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.variety.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (!isSupabaseConfigured) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-4">
        <div className="max-w-md w-full bg-white rounded-2xl shadow-sm border border-red-100 p-8 text-center">
          <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          <h1 className="text-xl font-bold text-gray-900 mb-2">Configuration Required</h1>
          <p className="text-gray-600 text-sm mb-6">
            Supabase credentials are missing. Please set <code className="bg-gray-100 px-1 rounded text-red-600">VITE_SUPABASE_URL</code> and <code className="bg-gray-100 px-1 rounded text-red-600">VITE_SUPABASE_ANON_KEY</code> in your environment variables.
          </p>
          <div className="text-xs text-gray-400 bg-gray-50 p-4 rounded-xl text-left font-mono">
            1. Go to Supabase Dashboard<br/>
            2. Project Settings &gt; API<br/>
            3. Copy Project URL & Anon Key<br/>
            4. Add to Secrets panel in AI Studio
          </div>
        </div>
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col fixed h-full z-20">
        <div className="p-6 flex items-center gap-3 border-b border-gray-100">
          <div className="w-10 h-10 bg-emerald-600 rounded-xl flex items-center justify-center shadow-sm shadow-emerald-200">
            <Sprout className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-sm font-bold text-gray-900 leading-tight">MAO Seeds</h1>
            <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold">Inventory System</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          <NavItem 
            icon={<LayoutDashboard className="w-4 h-4" />} 
            label="Dashboard" 
            active={activeView === 'dashboard'} 
            onClick={() => setActiveView('dashboard')}
          />
          <NavItem 
            icon={<Package className="w-4 h-4" />} 
            label="Inventory" 
            active={activeView === 'inventory'} 
            onClick={() => setActiveView('inventory')}
          />
          <NavItem 
            icon={<History className="w-4 h-4" />} 
            label="Distribution Log" 
            active={activeView === 'distribution'} 
            onClick={() => setActiveView('distribution')}
          />
          <NavItem 
            icon={<Settings className="w-4 h-4" />} 
            label="Settings" 
            active={activeView === 'settings'} 
            onClick={() => setActiveView('settings')}
          />
        </nav>

        <div className="p-4 border-t border-gray-100">
          <button 
            onClick={() => supabase.auth.signOut()}
            className="w-full flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64">
        {/* Header */}
        <header className="h-20 bg-white border-b border-gray-200 px-8 flex items-center justify-between sticky top-0 z-10">
          <div className="relative w-96">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input 
              type="text"
              placeholder="Search seeds or variety..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all"
            />
          </div>

          <div className="flex items-center gap-4">
            <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all relative">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            </button>
            <div className="h-8 w-[1px] bg-gray-200 mx-2"></div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">{session.user.email?.split('@')[0]}</p>
                <p className="text-[10px] text-gray-500 font-medium uppercase tracking-wider">Administrator</p>
              </div>
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center border border-gray-200">
                <User className="w-5 h-5 text-gray-500" />
              </div>
            </div>
          </div>
        </header>

        {/* View Content */}
        <div className="p-8 max-w-7xl mx-auto">
          {activeView === 'dashboard' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Dashboard Overview</h2>
                <p className="text-gray-500 text-sm mt-1">Summary of municipal seed distribution and stock.</p>
              </div>

              <div className="flex gap-4">
                <button 
                  onClick={() => {
                    setEditingItem(null);
                    setIsFormOpen(true);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-medium transition-all shadow-sm shadow-emerald-200"
                >
                  <Plus className="w-4 h-4" />
                  Add New Seed
                </button>
                <button 
                  onClick={() => {
                    setDistributingItem(null);
                    setIsDistributeOpen(true);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-medium transition-all shadow-sm shadow-blue-200"
                >
                  <Send className="w-4 h-4" />
                  Record Distribution
                </button>
                <button 
                  onClick={handleClearAll}
                  className="bg-white hover:bg-gray-50 text-red-600 border border-red-100 px-5 py-2.5 rounded-xl flex items-center gap-2 font-medium transition-all shadow-sm"
                >
                  <Trash2 className="w-4 h-4" />
                  Reset Database
                </button>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-4 gap-6">
                <StatCard label="Total Seeds" value={items.length.toString()} color="emerald" />
                <StatCard label="Low Stock" value={items.filter(i => i.status === 'Low Stock').length.toString()} color="amber" />
                <StatCard label="Out of Stock" value={items.filter(i => i.status === 'Out of Stock').length.toString()} color="red" />
                <StatCard label="Total Distributed" value={distributionRecords.length.toString()} color="blue" />
              </div>

              <div className="grid grid-cols-3 gap-8">
                <div className="col-span-2 bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
                  <h3 className="text-sm font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                    Recent Distributions
                  </h3>
                  <div className="space-y-4">
                    {distributionRecords.slice(0, 5).map(record => (
                      <div key={record.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center border border-gray-100">
                            <User className="w-4 h-4 text-gray-400" />
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-gray-900">{record.recipient_name}</p>
                            <p className="text-[10px] text-gray-500 uppercase font-bold">{record.seed_name}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-bold text-emerald-600">-{record.quantity} {record.unit}</p>
                          <p className="text-[10px] text-gray-400 font-medium">{new Date(record.date_distributed).toLocaleDateString()}</p>
                        </div>
                      </div>
                    ))}
                    {distributionRecords.length === 0 && (
                      <p className="text-center text-gray-400 text-sm py-8 italic">No recent distributions recorded.</p>
                    )}
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
                  <h3 className="text-sm font-bold text-gray-900 mb-6 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    Critical Stock Alerts
                  </h3>
                  <div className="space-y-3">
                    {items.filter(i => i.status !== 'Available').slice(0, 6).map(item => (
                      <div key={item.id} className="flex items-center justify-between p-3 border-b border-gray-50 last:border-0">
                        <div>
                          <p className="text-sm font-medium text-gray-900">{item.name}</p>
                          <p className={`text-[10px] font-bold uppercase ${item.status === 'Out of Stock' ? 'text-red-500' : 'text-amber-500'}`}>
                            {item.status}
                          </p>
                        </div>
                        <p className="text-sm font-bold text-gray-700">{item.quantity} {item.unit}</p>
                      </div>
                    ))}
                    {items.filter(i => i.status !== 'Available').length === 0 && (
                      <p className="text-center text-gray-400 text-sm py-8 italic">All stock levels are healthy.</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeView === 'inventory' && (
            <div className="space-y-8">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Seed Inventory</h2>
                  <p className="text-gray-500 text-sm mt-1">Manage and track municipal seed stock levels.</p>
                </div>
                <button 
                  onClick={() => {
                    setEditingItem(null);
                    setIsFormOpen(true);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2.5 rounded-xl flex items-center gap-2 font-medium transition-all shadow-sm shadow-emerald-200"
                >
                  <Plus className="w-4 h-4" />
                  Add New Seed
                </button>
              </div>

              <InventoryTable 
                items={filteredItems} 
                loading={loading}
                onEdit={(item) => {
                  setEditingItem(item);
                  setIsFormOpen(true);
                }}
                onDelete={handleDeleteSeed}
                onDistribute={(item) => {
                  setDistributingItem(item);
                  setIsDistributeOpen(true);
                }}
              />
            </div>
          )}

          {activeView === 'distribution' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Distribution Log</h2>
                <p className="text-gray-500 text-sm mt-1">Historical record of seed distributions to farmers.</p>
              </div>

              <DistributionLog 
                records={distributionRecords} 
                loading={loading} 
              />
            </div>
          )}

          {activeView === 'settings' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">System Settings</h2>
                <p className="text-gray-500 text-sm mt-1">Manage application preferences and data.</p>
              </div>

              <div className="max-w-2xl space-y-6">
                <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Database className="w-5 h-5 text-emerald-600" />
                    Data Management
                  </h3>
                  <p className="text-sm text-gray-600 mb-6">
                    Perform maintenance tasks on your inventory data. Use these actions with caution.
                  </p>
                  
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-red-50 rounded-xl border border-red-100">
                      <div>
                        <p className="text-sm font-bold text-red-900">Clear All Records</p>
                        <p className="text-xs text-red-600">Permanently delete all seeds and distribution history.</p>
                      </div>
                      <button 
                        onClick={handleClearAll}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-2 transition-all"
                      >
                        <Trash2 className="w-4 h-4" />
                        Clear All
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
                  <h3 className="text-lg font-bold text-gray-900 mb-4">System Information</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between py-2 border-b border-gray-50">
                      <span className="text-sm text-gray-500">Version</span>
                      <span className="text-sm font-bold text-gray-900">1.2.0</span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-50">
                      <span className="text-sm text-gray-500">Last Sync</span>
                      <span className="text-sm font-bold text-gray-900">{new Date().toLocaleTimeString()}</span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-sm text-gray-500">Database Status</span>
                      <span className="text-sm font-bold text-emerald-600 flex items-center gap-1">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        Connected
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <SeedForm 
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveSeed}
        onDelete={handleDeleteSeed}
        initialData={editingItem}
      />
      <DistributionForm 
        isOpen={isDistributeOpen}
        onClose={() => {
          setIsDistributeOpen(false);
          setDistributingItem(null);
        }}
        onSave={handleDistribute}
        seed={distributingItem}
        availableSeeds={items}
      />
    </div>
  );
}

function NavItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <button 
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
        active 
          ? 'bg-emerald-50 text-emerald-700 shadow-sm shadow-emerald-100/50' 
          : 'text-gray-500 hover:text-gray-900 hover:bg-gray-50'
      }`}
    >
      {icon}
      {label}
    </button>
  );
}

function StatCard({ label, value, subValue, color }: { label: string, value: string, subValue?: string, color: 'emerald' | 'amber' | 'red' | 'blue' }) {
  const colors = {
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-100',
    amber: 'bg-amber-50 text-amber-700 border-amber-100',
    red: 'bg-red-50 text-red-700 border-red-100',
    blue: 'bg-blue-50 text-blue-700 border-blue-100'
  };

  return (
    <div className="bg-white p-6 rounded-2xl border border-black/5 shadow-sm">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">{label}</p>
      <div className="flex items-baseline gap-1">
        <span className="text-3xl font-bold text-gray-900">{value}</span>
        {subValue && <span className="text-xs text-gray-400 font-medium">{subValue}</span>}
      </div>
    </div>
  );
}
