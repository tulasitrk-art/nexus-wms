import React, { useState } from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { calculatePredictiveVelocity } from '../../engine/decisionEngine';
import { 
  PackageSearch, 
  Search, 
  TrendingUp, 
  Plus, 
  CheckCircle2, 
  AlertTriangle 
} from 'lucide-react';

export const SKUInventoryTable: React.FC = () => {
  const { skus, bins, restockBin } = useWMSStore();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredSKUs = skus.filter(
    (s) =>
      s.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      s.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-10">
      
      {/* Search & Header Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <PackageSearch className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              SKU Inventory & Predictive Velocity Analytics
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Burn Rate Calculation, Dynamic Lead-Time Reordering & Stock Buffers
            </p>
          </div>
        </div>

        {/* Search Input */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search SKU code, name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            
            {/* Table Header */}
            <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-4">SKU Code</th>
                <th className="p-4">Item Name & Category</th>
                <th className="p-4">Unit Cost</th>
                <th className="p-4">Available / Allocated</th>
                <th className="p-4">Safety Buffer</th>
                <th className="p-4">Lead Time / Burn Rate</th>
                <th className="p-4">Reorder Status</th>
                <th className="p-4 text-right">Actions</th>
              </tr>
            </thead>

            {/* Table Body */}
            <tbody className="divide-y divide-slate-800/80">
              {filteredSKUs.map((sku) => {
                const velocity = calculatePredictiveVelocity(sku);
                const assignedBin = bins.find((b) => b.skuId === sku.id && b.status !== 'quarantined');

                return (
                  <tr key={sku.id} className="hover:bg-slate-900/60 transition-colors">
                    
                    {/* SKU Code */}
                    <td className="p-4 font-bold text-cyan-400">{sku.code}</td>

                    {/* Name & Category */}
                    <td className="p-4">
                      <div className="font-bold text-white font-sans text-xs">{sku.name}</div>
                      <div className="text-[10px] text-slate-400 mt-0.5">{sku.category}</div>
                    </td>

                    {/* Cost */}
                    <td className="p-4 text-slate-200 font-bold">${sku.unitCost}</td>

                    {/* Available / Allocated */}
                    <td className="p-4">
                      <div className="text-emerald-400 font-bold">{sku.availableStock} Available</div>
                      <div className="text-slate-400 text-[10px]">{sku.allocatedStock} Allocated</div>
                    </td>

                    {/* Safety Buffer */}
                    <td className="p-4 text-slate-300">{sku.safetyBuffer} units</td>

                    {/* Lead Time & Burn Rate */}
                    <td className="p-4">
                      <div>{sku.leadTimeDays} days lead time</div>
                      <div className="text-slate-400 text-[10px]">{sku.dailyBurnRate}/day burn rate</div>
                    </td>

                    {/* Reorder Recommendation */}
                    <td className="p-4">
                      <span
                        className={`px-2.5 py-1 rounded text-[10px] font-bold uppercase border ${
                          velocity.reorderRecommended
                            ? 'bg-amber-950/80 text-amber-300 border-amber-500/40 animate-pulse'
                            : 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                        }`}
                      >
                        {velocity.reorderRecommended ? 'Reorder Suggested' : 'Optimal Level'}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="p-4 text-right">
                      {assignedBin && (
                        <button
                          onClick={() => restockBin(assignedBin.id, 25)}
                          className="px-3 py-1.5 rounded-lg bg-emerald-600/80 hover:bg-emerald-600 text-white font-semibold text-[11px] shadow-sm transition-all inline-flex items-center gap-1"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Restock +25
                        </button>
                      )}
                    </td>

                  </tr>
                );
              })}
            </tbody>

          </table>
        </div>
      </div>

    </div>
  );
};
