import React, { useState } from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { WarehouseBin } from '../../types/wms';
import { 
  X, 
  Package, 
  AlertOctagon, 
  Plus, 
  CheckCircle2, 
  ShieldAlert, 
  RefreshCw, 
  Wrench, 
  Clock, 
  FileText, 
  AlertTriangle 
} from 'lucide-react';

interface BinModalProps {
  bin: WarehouseBin;
  onClose: () => void;
}

export const BinModal: React.FC<BinModalProps> = ({ bin, onClose }) => {
  const { skus, toggleBinQuarantine, restockBin, triggerItemDamage } = useWMSStore();
  const [restockAmount, setRestockAmount] = useState<number>(15);
  const [damageQty, setDamageQty] = useState<number>(1);
  const [damageReason, setDamageReason] = useState<string>('Scrapped due to handling defect');
  const [activeSubTab, setActiveSubTab] = useState<'inspect' | 'damage-action'>('inspect');

  const sku = skus.find((s) => s.id === bin.skuId);

  const getStatusBadge = () => {
    switch (bin.status) {
      case 'quarantined':
        return 'bg-purple-950/80 text-purple-300 border-purple-500/40 animate-pulse';
      case 'depleted':
        return 'bg-red-950/80 text-red-300 border-red-500/40';
      case 'low':
        return 'bg-amber-950/80 text-amber-300 border-amber-500/40';
      default:
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40';
    }
  };

  const handleApplyItemDamage = () => {
    triggerItemDamage(bin.id, damageQty, damageReason);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-5 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Bin Inspection: {bin.id}
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Aisle {bin.aisle} • Shelf {bin.shelf} • Lot: <span className="text-cyan-300 font-bold">{bin.lotNumber}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-Tab Navigation */}
        <div className="grid grid-cols-2 p-1 bg-slate-950 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveSubTab('inspect')}
            className={`py-2 rounded-lg transition-all ${
              activeSubTab === 'inspect'
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Lot & Stock Details
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab('damage-action')}
            className={`py-2 rounded-lg transition-all ${
              activeSubTab === 'damage-action'
                ? 'bg-amber-500 text-slate-950 font-bold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Damage & Quarantine Engine
          </button>
        </div>

        {activeSubTab === 'inspect' && (
          <div className="flex flex-col gap-4">
            {/* Bin Status & Lot Metadata */}
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Current Bin Status</span>
              <span className={`px-2.5 py-0.5 rounded text-xs font-mono font-bold uppercase border ${getStatusBadge()}`}>
                {bin.status}
              </span>
            </div>

            {/* FIFO Lot Details Box */}
            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col gap-2 font-mono text-xs">
              <div className="flex items-center justify-between text-slate-400">
                <span>Assigned SKU</span>
                <span className="text-cyan-300 font-bold">{sku ? `${sku.code} — ${sku.name}` : bin.skuId}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
                <span>Lot Number</span>
                <span className="text-white font-bold">{bin.lotNumber}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
                <span>Inbound Date (FIFO)</span>
                <span className="text-slate-200">{new Date(bin.inboundDate || Date.now()).toLocaleDateString()}</span>
              </div>
              <div className="flex items-center justify-between text-slate-400 pt-1 border-t border-slate-800">
                <span>Expiration Date</span>
                <span className="text-amber-400 font-bold">{bin.expiryDate || '2028-12-31'}</span>
              </div>
              {bin.damagedQuantity > 0 && (
                <div className="flex items-center justify-between text-red-400 pt-1 border-t border-slate-800 font-bold">
                  <span>Scrapped Items</span>
                  <span>{bin.damagedQuantity} units</span>
                </div>
              )}
            </div>

            {/* Capacity Progress Bar */}
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Active Shelf Stock</span>
                <span className="font-bold text-white">
                  {bin.quantity} / {bin.maxCapacity} units
                </span>
              </div>
              <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    bin.status === 'quarantined'
                      ? 'bg-purple-500'
                      : bin.quantity === 0
                      ? 'bg-red-500'
                      : bin.quantity < 10
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                  }`}
                  style={{ width: `${Math.min(100, (bin.quantity / bin.maxCapacity) * 100)}%` }}
                ></div>
              </div>
            </div>

            {/* Damage History Ledger */}
            {bin.damageHistory && bin.damageHistory.length > 0 && (
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
                  Damage Scrapped History Ledger
                </span>
                <div className="flex flex-col gap-1.5 max-h-28 overflow-y-auto pr-1">
                  {bin.damageHistory.map((rec) => (
                    <div key={rec.id} className="p-2 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono flex items-center justify-between">
                      <span className="text-red-400 font-bold">-{rec.quantity} Qty</span>
                      <span className="text-slate-400 truncate max-w-[200px]">{rec.reason}</span>
                      <span className="text-slate-500">{new Date(rec.timestamp).toLocaleTimeString()}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Restock Bar */}
            <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
              <input
                type="number"
                min="1"
                max={bin.maxCapacity - bin.quantity}
                value={restockAmount}
                onChange={(e) => setRestockAmount(Math.max(1, parseInt(e.target.value) || 1))}
                className="w-24 px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={() => {
                  restockBin(bin.id, restockAmount);
                  onClose();
                }}
                className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded-xl shadow-md transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Restock +{restockAmount} Units</span>
              </button>
            </div>

          </div>
        )}

        {/* Sub-Tab 2: Granular 2-Tier Damage & Quarantine Controls */}
        {activeSubTab === 'damage-action' && (
          <div className="flex flex-col gap-4">
            
            {/* Option 1: Item-Level Damage (Unit Decrement) */}
            <div className="p-4 rounded-xl bg-amber-950/20 border border-amber-500/30 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-amber-300 font-bold text-xs font-mono">
                <Wrench className="w-4 h-4 text-amber-400" />
                <span>1. Item-Level Damage (Unit Decrement)</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Decrements damaged units from the bin (e.g. 10 → 9), logs scrapped item to damage ledger, keeps remaining units active, and keeps bin status <span className="text-emerald-400 font-bold">ACTIVE</span>.
              </p>

              <div className="flex items-center gap-2">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono text-slate-400">Scrapped Qty</label>
                  <input
                    type="number"
                    min="1"
                    max={bin.quantity}
                    value={damageQty}
                    onChange={(e) => setDamageQty(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-20 px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-white"
                  />
                </div>
                <div className="flex-1 flex flex-col gap-1">
                  <label className="text-[10px] font-mono text-slate-400">Damage Reason</label>
                  <input
                    type="text"
                    value={damageReason}
                    onChange={(e) => setDamageReason(e.target.value)}
                    className="px-2.5 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs font-mono text-white"
                  />
                </div>
              </div>

              <button
                onClick={handleApplyItemDamage}
                className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white font-bold text-xs shadow transition-all"
              >
                Log Item Damage (-{damageQty} Units)
              </button>
            </div>

            {/* Option 2: Bin-Level Contamination (Quarantine) */}
            <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-500/40 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-purple-300 font-bold text-xs font-mono">
                <AlertOctagon className="w-4 h-4 text-purple-400" />
                <span>2. Bin-Level Contamination (Quarantine)</span>
              </div>
              <p className="text-[11px] text-slate-300 leading-relaxed">
                Locks entire bin location to <span className="text-purple-300 font-bold">QUARANTINED</span> (purple state on map), removes all stock from active allocation, and immediately triggers live mid-wave pick path rerouting.
              </p>

              <button
                onClick={() => {
                  toggleBinQuarantine(bin.id);
                  onClose();
                }}
                className={`w-full py-2.5 rounded-xl font-bold text-xs shadow transition-all flex items-center justify-center gap-2 ${
                  bin.status === 'quarantined'
                    ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                    : 'bg-purple-600 hover:bg-purple-500 text-white'
                }`}
              >
                <AlertOctagon className="w-4 h-4" />
                <span>
                  {bin.status === 'quarantined'
                    ? 'Lift Quarantine & Mark Bin Active'
                    : 'Quarantine Bin & Reroute Active Waves'}
                </span>
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
