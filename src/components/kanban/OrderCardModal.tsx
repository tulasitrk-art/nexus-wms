import React, { useState } from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { Order, OrderStatus } from '../../types/wms';
import { 
  X, 
  ShoppingBag, 
  User, 
  Clock, 
  Zap, 
  CheckCircle2, 
  Truck, 
  ShieldAlert, 
  PackageCheck, 
  Barcode, 
  Box, 
  ArrowLeft, 
  ArrowRight, 
  Printer, 
  QrCode, 
  Globe, 
  MapPin, 
  Plane 
} from 'lucide-react';
import { formatIST } from '../../utils/timeUtils';

interface OrderCardModalProps {
  order: Order;
  onClose: () => void;
}

export const OrderCardModal: React.FC<OrderCardModalProps> = ({ order, onClose }) => {
  const { skus, bins, moveOrderStage, setSelectedTrackingOrderId } = useWMSStore();
  const [barcodeInput, setBarcodeInput] = useState('');
  const [isScanned, setIsScanned] = useState(order.qcScanned || false);

  const getTierBadge = (tier: Order['customerTier']) => {
    switch (tier) {
      case 'VIP':
        return 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black shadow-md shadow-amber-500/20';
      case 'Enterprise':
        return 'bg-gradient-to-r from-purple-500 to-indigo-500 text-white font-bold shadow-md';
      case 'Express':
        return 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold';
      default:
        return 'bg-slate-800 text-slate-300 border border-slate-700';
    }
  };

  const getStatusBadge = (status: Order['status']) => {
    switch (status) {
      case 'dispatched':
        return 'bg-emerald-950 text-emerald-300 border-emerald-500/40';
      case 'backordered':
        return 'bg-red-950 text-red-300 border-red-500/40 animate-pulse';
      case 'qc':
        return 'bg-purple-950 text-purple-300 border-purple-500/40';
      case 'picking':
        return 'bg-cyan-950 text-cyan-300 border-cyan-500/40';
      case 'allocated':
        return 'bg-blue-950 text-blue-300 border-blue-500/40';
      default:
        return 'bg-slate-800 text-slate-300 border border-slate-700';
    }
  };

  const recommendedBoxSize = order.boxSize || (
    order.totalValue > 5000
      ? 'Pallet Container'
      : order.totalValue > 2500
      ? 'Heavy Duty Large Box'
      : order.items.length > 2
      ? 'Medium Duty Box'
      : 'Small Standard Box'
  );

  const recommendedCarrier = order.carrierDetails?.carrierName || order.carrier || (
    order.customerTier === 'VIP'
      ? 'SpaceX Cargo Direct'
      : order.customerTier === 'Express'
      ? 'DHL Global Express'
      : 'BlueDart Apex'
  );

  const handleSimulateScan = () => {
    setIsScanned(true);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-5 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white font-mono">
                  {order.orderNumber}
                </h3>
                <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-mono ${getTierBadge(order.customerTier)}`}>
                  {order.customerTier}
                </span>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                  {order.waybillNumber || 'AWB-89412-IN'}
                </span>
              </div>
              <p className="text-xs text-slate-400 flex items-center gap-1.5 mt-0.5">
                <User className="w-3.5 h-3.5 text-slate-500" />
                {order.customerName} • Destination: {order.exportDestination?.state || 'Telangana'} Branch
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

        {/* Global Import Origin & Export Destination Passport Card */}
        <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
          <div className="flex flex-col gap-1 border-r border-slate-800 pr-2">
            <span className="text-cyan-400 font-bold flex items-center gap-1 font-sans">
              <Globe className="w-3.5 h-3.5 text-cyan-400" />
              GLOBAL IMPORT ORIGIN
            </span>
            <span className="text-white font-bold">{order.importOrigin?.hubName || 'Tokyo High-Tech Hub'} ({order.importOrigin?.country || 'Japan'})</span>
            <span className="text-slate-400 text-[10px]">Port Code: {order.importOrigin?.portCode || 'JPN-TYO-99'}</span>
          </div>

          <div className="flex flex-col gap-1">
            <span className="text-emerald-400 font-bold flex items-center gap-1 font-sans">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" />
              EXPORT DESTINATION (INDIA)
            </span>
            <span className="text-white font-bold">{order.exportDestination?.recipientName || order.customerName}</span>
            <span className="text-emerald-300 text-[10px]">{order.exportDestination?.district || 'Hyderabad'}, {order.exportDestination?.state || 'Telangana'} ({order.exportDestination?.pincode || '500032'})</span>
          </div>
        </div>

        {/* Priority Score & Status Banner */}
        <div className="grid grid-cols-3 gap-3">
          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between font-mono">
            <span className="text-[11px] text-slate-400 font-medium font-sans">Priority Score</span>
            <span className="text-sm font-black text-cyan-400">
              {order.priorityScore} / 100
            </span>
          </div>

          <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
            <span className="text-[11px] text-slate-400 font-medium font-sans">Stage Status</span>
            <span className={`px-2 py-0.5 rounded text-[11px] font-mono font-bold uppercase border ${getStatusBadge(order.status)}`}>
              {order.status}
            </span>
          </div>

          <button
            onClick={() => {
              onClose();
              setSelectedTrackingOrderId(order.id);
            }}
            className="p-3 rounded-xl bg-cyan-950/80 hover:bg-cyan-900/90 border border-cyan-500/40 text-cyan-300 font-mono text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow"
          >
            <Plane className="w-4 h-4 text-cyan-400" />
            <span>Track Waybill →</span>
          </button>
        </div>

        {/* Backorder Reason Alert */}
        {order.status === 'backordered' && (
          <div className="p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 flex items-start gap-2.5 text-xs text-red-300">
            <ShieldAlert className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
            <div>
              <div className="font-bold font-mono">Stock Preemption Deficit Alert</div>
              <div className="text-[11px] text-red-400/90 mt-0.5">
                {order.backorderReason || 'Order paused due to VIP stock preemption.'}
                {order.associatedPoNumber && (
                  <span className="block mt-1 font-bold text-amber-300">
                    Automated Supplier Backfill Purchase Order Dispatched: {order.associatedPoNumber}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}

        {/* QC & Verification Panel */}
        {order.status === 'qc' && (
          <div className="p-4 rounded-xl bg-purple-950/30 border border-purple-500/40 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b border-purple-500/20 pb-2">
              <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5 font-mono">
                <PackageCheck className="w-4 h-4 text-purple-400" />
                QC & VERIFICATION PACKING STATION
              </span>
              <span className="text-[10px] font-mono text-purple-400 bg-purple-950 px-2 py-0.5 rounded border border-purple-500/30">
                STAGE 4 / 5
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 text-xs font-mono">
              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex flex-col gap-1">
                <span className="text-slate-400 text-[10px] flex items-center gap-1">
                  <Box className="w-3 h-3 text-cyan-400" />
                  Recommended Box Size
                </span>
                <span className="font-bold text-cyan-300">{recommendedBoxSize}</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex flex-col gap-1">
                <span className="text-slate-400 text-[10px] flex items-center gap-1">
                  <Truck className="w-3 h-3 text-emerald-400" />
                  Assigned Carrier
                </span>
                <span className="font-bold text-emerald-300">{recommendedCarrier}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 mt-1">
              <div className="relative flex-1">
                <Barcode className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Scan SKU barcode..."
                  value={barcodeInput}
                  onChange={(e) => setBarcodeInput(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-purple-500"
                />
              </div>

              <button
                type="button"
                onClick={handleSimulateScan}
                className={`px-3 py-2 rounded-xl text-xs font-bold font-mono transition-all flex items-center gap-1 ${
                  isScanned
                    ? 'bg-emerald-600 text-white'
                    : 'bg-purple-600 hover:bg-purple-500 text-white shadow'
                }`}
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>{isScanned ? 'Scan Verified ✓' : 'Verify Barcode'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Line Items Breakdown */}
        <div className="flex flex-col gap-2">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Order Line Items & Bin Allocations
          </span>
          <div className="flex flex-col gap-2 max-h-32 overflow-y-auto pr-1">
            {order.items.map((item, idx) => {
              const sku = skus.find((s) => s.id === item.skuId);
              const bin = bins.find((b) => b.id === item.allocatedBinId);

              return (
                <div
                  key={idx}
                  className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs"
                >
                  <div>
                    <div className="font-bold text-slate-200 font-mono">
                      {sku ? sku.code : item.skuId} — {sku?.name}
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                      Allocated Bin: <span className="text-cyan-400 font-bold">{bin ? bin.id : 'Pending'}</span>
                      {bin && ` (Aisle ${bin.aisle}, Shelf ${bin.shelf})`}
                    </div>
                  </div>

                  <div className="text-right font-mono">
                    <div className="text-slate-100 font-bold">
                      {item.quantityAllocated} / {item.quantityRequested} Qty
                    </div>
                    <div className="text-[10px] text-slate-400">
                      ${sku ? sku.unitCost * item.quantityRequested : 0}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3-Point IST Lifecycle Timestamps */}
        <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] font-mono">
          <div>
            <div className="text-slate-400 text-[10px]">Order Ingested [IST]</div>
            <div className="font-bold text-slate-200">{order.orderIngestedAt || formatIST(order.createdAt)}</div>
          </div>

          <div>
            <div className="text-slate-400 text-[10px]">Dispatched [IST]</div>
            <div className="font-bold text-cyan-300">{order.dispatchedAt || 'In Warehouse'}</div>
          </div>

          <div>
            <div className="text-slate-400 text-[10px]">Expected Delivery [IST]</div>
            <div className="font-bold text-emerald-400">{order.deliveredAt || order.expectedDeliveryAt}</div>
          </div>
        </div>

        {/* Forward & Backward Stage Advancement Actions */}
        <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
          {order.status === 'picking' && (
            <button
              onClick={() => {
                moveOrderStage(order.id, 'allocated');
                onClose();
              }}
              className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Allocated</span>
            </button>
          )}

          {order.status === 'qc' && (
            <button
              onClick={() => {
                moveOrderStage(order.id, 'picking');
                onClose();
              }}
              className="px-3 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold transition-all flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back to Picking</span>
            </button>
          )}

          {order.status === 'pending' && (
            <button
              onClick={() => {
                moveOrderStage(order.id, 'allocated');
                onClose();
              }}
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1"
            >
              <span>Allocate Inventory</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {order.status === 'allocated' && (
            <button
              onClick={() => {
                moveOrderStage(order.id, 'picking');
                onClose();
              }}
              className="flex-1 py-2.5 rounded-xl bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1"
            >
              <span>Dispatch Picking Wave</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {order.status === 'picking' && (
            <button
              onClick={() => {
                moveOrderStage(order.id, 'qc');
                onClose();
              }}
              className="flex-1 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1"
            >
              <span>Send to QC Verification</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          {order.status === 'qc' && (
            <button
              onClick={() => {
                moveOrderStage(order.id, 'dispatched');
                onClose();
              }}
              className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Pass QC & Dispatch Package</span>
            </button>
          )}

          {order.status === 'backordered' && (
            <button
              onClick={() => {
                moveOrderStage(order.id, 'allocated');
                onClose();
              }}
              className="flex-1 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition-all shadow-md flex items-center justify-center gap-1"
            >
              <span>Retry Stock Allocation</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
