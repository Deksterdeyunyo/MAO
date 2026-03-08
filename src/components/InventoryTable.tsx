import React from 'react';
import { SeedItem } from '../types/inventory';
import { Edit2, Trash2, AlertCircle, CheckCircle2, XCircle, Send } from 'lucide-react';
import { cn, formatSafeDate } from '../lib/utils';

interface InventoryTableProps {
  items: SeedItem[];
  onEdit: (item: SeedItem) => void;
  onDelete: (id: string) => void;
  onDistribute: (item: SeedItem) => void;
  loading: boolean;
}

export default function InventoryTable({ items, onEdit, onDelete, onDistribute, loading }: InventoryTableProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Available':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Low Stock':
        return 'bg-amber-50 text-amber-700 border-amber-100';
      case 'Out of Stock':
        return 'bg-red-50 text-red-700 border-red-100';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Available':
        return <CheckCircle2 className="w-3 h-3" />;
      case 'Low Stock':
        return <AlertCircle className="w-3 h-3" />;
      case 'Out of Stock':
        return <XCircle className="w-3 h-3" />;
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="w-full h-64 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500 font-medium">Loading inventory...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto bg-white rounded-2xl border border-black/5 shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-bottom border-gray-100 bg-gray-50/50">
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Seed Name</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Variety</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Stock Level</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Expiry Date</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {items.length === 0 ? (
            <tr>
              <td colSpan={6} className="px-6 py-12 text-center text-gray-400 text-sm">
                No seeds found in inventory.
              </td>
            </tr>
          ) : (
            items.map((item) => (
              <tr key={item.id} className="hover:bg-gray-50/50 transition-colors group">
                <td className="px-6 py-4">
                  <div className="font-medium text-gray-900">{item.name}</div>
                  <div className="text-xs text-gray-500">Received: {formatSafeDate(item.date_received)}</div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600 font-mono italic">
                  {item.variety}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-sm font-semibold text-gray-900">{item.quantity}</span>
                    <span className="text-xs text-gray-500">{item.unit}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border",
                    getStatusColor(item.status)
                  )}>
                    {getStatusIcon(item.status)}
                    {item.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-sm text-gray-600">
                  {formatSafeDate(item.expiry_date)}
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => onDistribute(item)}
                      disabled={item.quantity <= 0}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all disabled:opacity-30 disabled:cursor-not-allowed"
                      title="Distribute Seeds"
                    >
                      <Send className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onEdit(item)}
                      className="p-2 text-gray-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-all"
                      title="Edit Item"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                      title="Delete Item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
