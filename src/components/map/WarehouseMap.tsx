import React, { useState } from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { BinModal } from './BinModal';
import { computeOptimalPickPath } from '../../engine/pathfindingEngine';
import { WarehouseBin, Picker } from '../../types/wms';
import { 
  Map, 
  UserCheck, 
  Navigation, 
  AlertOctagon, 
  Package, 
  Sparkles, 
  CheckCircle2, 
  Info 
} from 'lucide-react';

export const WarehouseMap: React.FC = () => {
  const { bins, pickers, skus, selectedBinId, setSelectedBinId, orders } = useWMSStore();
  const [selectedPickerId, setSelectedPickerId] = useState<string>('picker-1');
  const [aisleFilter, setAisleFilter] = useState<string>('all');

  const selectedPicker = pickers.find((p) => p.id === selectedPickerId) || pickers[0];
  const modalBin = bins.find((b) => b.id === selectedBinId);

  // Determine target bins for selected picker's assigned order
  const assignedOrder = orders.find((o) => o.id === selectedPicker?.assignedOrderId);
  const activeTargetBinIds = assignedOrder
    ? assignedOrder.items.map((i) => i.allocatedBinId).filter(Boolean) as string[]
    : ['BIN-A1-03', 'BIN-B2-02'];

  const targetBins = bins.filter((b) => activeTargetBinIds.includes(b.id));

  // Compute optimized picking path
  const pathResult = computeOptimalPickPath(
    selectedPicker?.currentLocation || { x: 0, y: 0 },
    targetBins
  );

  const aisles = ['A', 'B', 'C', 'D'] as const;
  const shelves = [1, 2, 3, 4, 5] as const;

  const getBinStyle = (bin: WarehouseBin) => {
    if (bin.status === 'quarantined') {
      return 'bg-purple-900/80 border-purple-500/80 text-purple-200 shadow-lg shadow-purple-500/30 animate-pulse-glow';
    }
    if (bin.quantity === 0 || bin.status === 'depleted') {
      return 'bg-red-950/80 border-red-500/60 text-red-300';
    }
    if (bin.status === 'low') {
      return 'bg-amber-950/80 border-amber-500/60 text-amber-300';
    }
    return 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300 hover:border-cyan-400';
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-10">
      
      {/* Map Control Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Map className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              Interactive 2D Warehouse Floor Map
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Live Coordinate Grid & Picker Trajectory Path Optimization
            </p>
          </div>
        </div>

        {/* Picker Route Selector */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <div className="flex items-center gap-2 bg-slate-950/80 p-1.5 rounded-xl border border-slate-800 text-xs font-mono">
            <UserCheck className="w-4 h-4 text-cyan-400 ml-1" />
            <select
              value={selectedPickerId}
              onChange={(e) => setSelectedPickerId(e.target.value)}
              className="bg-transparent text-slate-200 focus:outline-none cursor-pointer pr-2 font-semibold"
            >
              {pickers.map((p) => (
                <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          {/* Distance Telemetry Pill */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-950/80 text-cyan-300 border border-cyan-500/30 text-xs font-mono">
            <Navigation className="w-3.5 h-3.5 text-cyan-400" />
            <span>Path: {pathResult.totalDistance} meters</span>
          </div>
        </div>

      </div>

      {/* Map Canvas & Grid Container */}
      <div className="relative glass-panel p-6 rounded-2xl overflow-x-auto min-w-[700px]">
        
        {/* Color Legend Header */}
        <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800 text-xs font-mono">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-emerald-500 shadow-sm shadow-emerald-500/50"></span>
              Optimal Stock
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-amber-500 shadow-sm shadow-amber-500/50"></span>
              Low Stock (&lt;10)
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-red-500 shadow-sm shadow-red-500/50"></span>
              Depleted
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded bg-purple-500 shadow-sm shadow-purple-500/50 animate-pulse"></span>
              Quarantined / Damaged
            </span>
          </div>

          <div className="text-slate-400">
            Click any bin card to inspect lot details or toggle quarantine
          </div>
        </div>

        {/* 2D Aisles Grid */}
        <div className="grid grid-cols-4 gap-6 relative">
          
          {aisles.map((aisle) => (
            <div key={aisle} className="flex flex-col gap-3">
              
              {/* Aisle Banner Header */}
              <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono font-bold text-slate-300">
                <span className="text-cyan-400">AISLE {aisle}</span>
                <span className="text-[10px] text-slate-500">Zone {aisle}-1</span>
              </div>

              {/* Shelves 1 to 5 */}
              <div className="flex flex-col gap-2.5">
                {shelves.map((shelf) => {
                  const bin = bins.find((b) => b.aisle === aisle && b.shelf === shelf);
                  if (!bin) return null;
                  const sku = skus.find((s) => s.id === bin.skuId);
                  const isTarget = activeTargetBinIds.includes(bin.id);

                  return (
                    <button
                      type="button"
                      role="button"
                      key={bin.id}
                      aria-label={`Bin ${bin.id} Shelf ${bin.shelf} SKU ${sku ? sku.code : bin.skuId} Quantity ${bin.quantity}`}
                      onClick={() => setSelectedBinId(bin.id)}
                      className={`group relative p-3 rounded-xl border text-left transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none ${getBinStyle(
                        bin
                      )} ${isTarget ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-950' : ''}`}
                    >
                      <div className="flex items-center justify-between text-xs font-mono font-bold mb-1">
                        <span>{bin.id}</span>
                        <span>Shelf {bin.shelf}</span>
                      </div>

                      <div className="text-xs font-semibold truncate text-slate-100 group-hover:text-cyan-300">
                        {sku ? sku.code : bin.skuId}
                      </div>

                      <div className="flex items-center justify-between text-[11px] font-mono mt-2 pt-1 border-t border-white/10">
                        <span>Qty: {bin.quantity}</span>
                        <span className="text-[10px] opacity-75">Cap: {bin.maxCapacity}</span>
                      </div>

                      {/* Target Indicator Pin */}
                      {isTarget && (
                        <div className="absolute -top-2 -right-2 px-2 py-0.5 rounded-full bg-cyan-400 text-slate-950 text-[9px] font-bold shadow-md shadow-cyan-400/50 flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" />
                          PICK TARGET
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

            </div>
          ))}

        </div>

        {/* Dispatch Station Banner */}
        <div className="mt-6 p-3 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between text-xs font-mono text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping"></span>
            <span>DISPATCH & VERIFICATION DOCK (Co-ordinates: 8, 0)</span>
          </div>
          <span className="text-cyan-400 font-bold">Automated Packing Conveyor Active</span>
        </div>

      </div>

      {/* Bin Inspection Modal */}
      {modalBin && <BinModal bin={modalBin} onClose={() => setSelectedBinId(null)} />}

    </div>
  );
};
