import React, { useState } from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { PurchaseOrder, POStage } from '../../types/wms';
import { 
  Truck, 
  PackageCheck, 
  Barcode, 
  Clock, 
  CheckCircle2, 
  ChevronRight, 
  Plus, 
  ArrowRight, 
  MapPin, 
  ShieldCheck, 
  Building2, 
  Sparkles 
} from 'lucide-react';

export const InboundProcurement: React.FC = () => {
  const { 
    purchaseOrders, 
    skus, 
    bins, 
    createPurchaseOrder, 
    advancePOStage, 
    scanPODockIntake, 
    confirmPOPutaway 
  } = useWMSStore();

  const [selectedSkuId, setSelectedSkuId] = useState(skus[0]?.id || 'sku-1');
  const [orderQty, setOrderQty] = useState(30);
  const [activeTab, setActiveTab] = useState<'pipeline' | 'new-po'>('pipeline');
  const [scanInput, setScanInput] = useState<{ [poId: string]: string }>({});

  const stages: { id: POStage; title: string; subtitle: string; color: string }[] = [
    { id: 'po_generated', title: '1. PO Generated', subtitle: 'Auto-Triggered / Reorder', color: 'border-blue-500/40 text-blue-300' },
    { id: 'in_transit', title: '2. In Transit', subtitle: 'Simulated Lead Time Countdown', color: 'border-cyan-500/40 text-cyan-300' },
    { id: 'dock_receiving', title: '3. Dock Receiving', subtitle: 'Barcode Intake Verification', color: 'border-amber-500/40 text-amber-300' },
    { id: 'putaway_scan', title: '4. Putaway & Shelf Scan', subtitle: 'Stock Available for Picking', color: 'border-emerald-500/40 text-emerald-300' },
  ];

  const handleCreatePO = (e: React.FormEvent) => {
    e.preventDefault();
    createPurchaseOrder(selectedSkuId, orderQty);
    setActiveTab('pipeline');
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-10">
      
      {/* Header Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Truck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              Inbound Procurement & 4-Step Putaway Engine
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              PO Generation → Vendor Transit → Dock Receiving Barcode Scan → Target Bin Putaway
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab(activeTab === 'pipeline' ? 'new-po' : 'pipeline')}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-semibold shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>{activeTab === 'pipeline' ? 'Generate New PO' : 'View Inbound Pipeline'}</span>
          </button>
        </div>
      </div>

      {/* View 1: 4-Step Pipeline Columns */}
      {activeTab === 'pipeline' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {stages.map((stage) => {
            const stagePOs = purchaseOrders.filter((p) => p.stage === stage.id);

            return (
              <div
                key={stage.id}
                className="glass-panel p-3.5 rounded-2xl flex flex-col gap-3 min-h-[480px] bg-slate-900/40 border-slate-800"
              >
                {/* Column Header */}
                <div className={`flex flex-col gap-0.5 pb-2 border-b text-xs font-bold font-mono ${stage.color}`}>
                  <div className="flex items-center justify-between">
                    <span>{stage.title}</span>
                    <span className="px-2 py-0.5 rounded-full bg-slate-950 text-slate-300 border border-slate-800 text-[10px]">
                      {stagePOs.length}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-normal">{stage.subtitle}</div>
                </div>

                {/* PO List */}
                <div className="flex flex-col gap-3 overflow-y-auto max-h-[600px] pr-1">
                  {stagePOs.length === 0 ? (
                    <div className="p-4 text-center text-[11px] text-slate-500 font-mono border border-dashed border-slate-800 rounded-xl mt-2">
                      No POs in stage
                    </div>
                  ) : (
                    stagePOs.map((po) => {
                      const sku = skus.find((s) => s.id === po.skuId);
                      const targetBin = bins.find((b) => b.id === po.targetBinId);

                      return (
                        <div
                          key={po.id}
                          className="group p-3.5 rounded-xl bg-slate-950/80 hover:bg-slate-900 border border-slate-800/80 hover:border-cyan-500/40 transition-all flex flex-col gap-2.5 shadow-sm"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-white font-mono">
                              {po.poNumber}
                            </span>
                            <span className="px-2 py-0.5 rounded text-[9px] font-mono font-bold bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                              Qty: +{po.quantity}
                            </span>
                          </div>

                          <div className="text-xs font-bold text-cyan-300 font-mono">
                            {sku ? sku.code : po.skuId} — {sku?.name}
                          </div>

                          <div className="text-[11px] text-slate-400 font-mono flex items-center justify-between">
                            <span>Supplier: {po.supplierName}</span>
                          </div>

                          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800/80 text-[11px] font-mono text-slate-300 flex items-center justify-between">
                            <span className="flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-cyan-400" />
                              Target Bin: <span className="text-cyan-300 font-bold">{po.targetBinId}</span>
                            </span>
                            <span>Est Lead: {po.leadTimeDays}d</span>
                          </div>

                          {/* Stage Specific Interactive Action Buttons */}
                          <div className="pt-2 border-t border-slate-800/80 flex flex-col gap-2">
                            {po.stage === 'po_generated' && (
                              <button
                                onClick={() => advancePOStage(po.id)}
                                className="w-full py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold transition-all flex items-center justify-center gap-1 shadow"
                              >
                                <span>Dispatch Vendor Transit</span>
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}

                            {po.stage === 'in_transit' && (
                              <button
                                onClick={() => scanPODockIntake(po.id)}
                                className="w-full py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-white text-[11px] font-bold transition-all flex items-center justify-center gap-1 shadow"
                              >
                                <Barcode className="w-3.5 h-3.5" />
                                <span>Scan Intake Barcode ({po.trackingBarcode.substring(0, 10)})</span>
                              </button>
                            )}

                            {po.stage === 'dock_receiving' && (
                              <div className="flex flex-col gap-1.5">
                                <div className="text-[10px] text-amber-400 font-mono flex items-center gap-1">
                                  <ShieldCheck className="w-3 h-3" />
                                  Intake Barcode Verified!
                                </div>
                                <button
                                  onClick={() => confirmPOPutaway(po.id)}
                                  className="w-full py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold transition-all flex items-center justify-center gap-1 shadow"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Confirm Shelf Scan Putaway</span>
                                </button>
                              </div>
                            )}

                            {po.stage === 'putaway_scan' && (
                              <div className="text-[10px] font-mono text-emerald-400 font-bold flex items-center justify-center gap-1 py-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                STOCK AVAILABLE FOR PICKING
                              </div>
                            )}
                          </div>

                        </div>
                      );
                    })
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* View 2: Create Manual PO Form */}
      {activeTab === 'new-po' && (
        <form onSubmit={handleCreatePO} className="glass-panel p-6 rounded-2xl max-w-lg mx-auto w-full flex flex-col gap-4">
          <div className="flex items-center gap-2 pb-3 border-b border-slate-800">
            <Building2 className="w-5 h-5 text-cyan-400" />
            <h3 className="text-base font-bold text-white">Generate Supplier Purchase Order (PO)</h3>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-300">Select Target SKU</label>
            <select
              value={selectedSkuId}
              onChange={(e) => setSelectedSkuId(e.target.value)}
              className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
            >
              {skus.map((sku) => (
                <option key={sku.id} value={sku.id}>
                  {sku.code} — {sku.name} (Lead Time: {sku.leadTimeDays}d)
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-300">Purchase Order Quantity</label>
            <input
              type="number"
              min="5"
              max="500"
              value={orderQty}
              onChange={(e) => setOrderQty(Math.max(5, parseInt(e.target.value) || 5))}
              className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          <button
            type="submit"
            className="mt-2 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold text-xs shadow-lg transition-all"
          >
            Issue Purchase Order to Vendor
          </button>
        </form>
      )}

    </div>
  );
};
