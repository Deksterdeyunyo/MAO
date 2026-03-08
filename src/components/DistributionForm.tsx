import React, { useState } from 'react';
import { SeedItem } from '../types/inventory';
import { X, Send, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface DistributionFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (data: {
    seed_id: string;
    seed_name: string;
    recipient_name: string;
    quantity: number;
    unit: string;
    date_distributed: string;
    remarks: string;
  }) => Promise<void>;
  seed: SeedItem | null;
  availableSeeds?: SeedItem[];
}

export default function DistributionForm({ isOpen, onClose, onSave, seed, availableSeeds = [] }: DistributionFormProps) {
  const [loading, setLoading] = useState(false);
  const [selectedSeedId, setSelectedSeedId] = useState<string>('');
  const [formData, setFormData] = useState({
    recipient_name: '',
    quantity: 0,
    date_distributed: new Date().toISOString().split('T')[0],
    remarks: ''
  });

  const currentSeed = seed || availableSeeds.find(s => s.id === selectedSeedId);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentSeed) return;
    
    if (formData.quantity > currentSeed.quantity) {
      alert('Distribution quantity cannot exceed available stock.');
      return;
    }

    setLoading(true);
    try {
      await onSave({
        ...formData,
        seed_id: currentSeed.id,
        seed_name: currentSeed.name,
        unit: currentSeed.unit
      });
      onClose();
      setFormData({
        recipient_name: '',
        quantity: 0,
        date_distributed: new Date().toISOString().split('T')[0],
        remarks: ''
      });
      setSelectedSeedId('');
    } catch (error) {
      console.error('Error recording distribution:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
          >
            <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Record Distribution</h2>
                {currentSeed && <p className="text-xs text-gray-500">{currentSeed.name} ({currentSeed.variety})</p>}
              </div>
              <button onClick={onClose} className="p-2 hover:bg-gray-200 rounded-full transition-colors">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {!seed && (
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Select Seed from Inventory</label>
                  <select
                    required
                    value={selectedSeedId}
                    onChange={(e) => setSelectedSeedId(e.target.value)}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  >
                    <option value="">-- Choose a seed --</option>
                    {availableSeeds.filter(s => s.quantity > 0).map(s => (
                      <option key={s.id} value={s.id}>{s.name} - {s.variety} ({s.quantity} {s.unit} available)</option>
                    ))}
                  </select>
                </div>
              )}

              {currentSeed && (
                <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 mb-4">
                  <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wider mb-1">Available Stock</p>
                  <p className="text-2xl font-bold text-emerald-900">{currentSeed.quantity} <span className="text-sm font-medium">{currentSeed.unit}</span></p>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Recipient Name</label>
                <input
                  type="text"
                  required
                  value={formData.recipient_name}
                  onChange={(e) => setFormData({ ...formData, recipient_name: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  placeholder="e.g. Juan Dela Cruz"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Quantity to Distribute</label>
                  <input
                    type="number"
                    required
                    min="1"
                    max={currentSeed?.quantity || 999999}
                    value={formData.quantity}
                    onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Date Distributed</label>
                  <input
                    type="date"
                    required
                    value={formData.date_distributed}
                    onChange={(e) => setFormData({ ...formData, date_distributed: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1.5">Remarks (Optional)</label>
                <textarea
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl py-2 px-4 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 h-20 resize-none"
                  placeholder="e.g. For Brgy. San Jose farmers"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 px-4 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading || !currentSeed || formData.quantity <= 0 || formData.quantity > currentSeed.quantity}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white font-medium py-2.5 rounded-xl flex items-center justify-center gap-2 transition-all shadow-sm shadow-emerald-200 disabled:opacity-50"
                >
                  {loading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Record Distribution
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
