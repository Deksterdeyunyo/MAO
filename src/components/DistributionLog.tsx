import React from 'react';
import { DistributionRecord } from '../types/inventory';
import { formatSafeDate } from '../lib/utils';
import { History, User, Calendar, Package } from 'lucide-react';

interface DistributionLogProps {
  records: DistributionRecord[];
  loading: boolean;
}

export default function DistributionLog({ records, loading }: DistributionLogProps) {
  if (loading) {
    return (
      <div className="w-full h-64 flex items-center justify-center">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500 font-medium">Loading distribution logs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto bg-white rounded-2xl border border-black/5 shadow-sm">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-bottom border-gray-100 bg-gray-50/50">
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Recipient</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Seed Distributed</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Quantity</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Date</th>
            <th className="px-6 py-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Remarks</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-50">
          {records.length === 0 ? (
            <tr>
              <td colSpan={5} className="px-6 py-12 text-center text-gray-400 text-sm">
                <div className="flex flex-col items-center gap-2">
                  <History className="w-8 h-8 opacity-20" />
                  <p>No distribution records found.</p>
                </div>
              </td>
            </tr>
          ) : (
            records.map((record) => (
              <tr key={record.id} className="hover:bg-gray-50/50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center">
                      <User className="w-4 h-4 text-blue-600" />
                    </div>
                    <span className="font-medium text-gray-900">{record.recipient_name}</span>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Package className="w-4 h-4 text-gray-400" />
                    {record.seed_name}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <span className="text-sm font-semibold text-gray-900">{record.quantity}</span>
                  <span className="text-xs text-gray-500 ml-1">{record.unit}</span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4 text-gray-400" />
                    {formatSafeDate(record.date_distributed)}
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500 italic">
                  {record.remarks || '-'}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
