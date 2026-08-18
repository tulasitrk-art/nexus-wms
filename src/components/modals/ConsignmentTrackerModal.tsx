import React from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { Order } from '../../types/wms';
import { 
  X, 
  Globe, 
  MapPin, 
  Truck, 
  CheckCircle2, 
  Clock, 
  Plane, 
  ShieldCheck, 
  Barcode, 
  ArrowRight, 
  User, 
  Navigation, 
  Building2, 
  FileText, 
  Compass, 
  Sparkles 
} from 'lucide-react';
import { formatIST } from '../../utils/timeUtils';

interface ConsignmentTrackerModalProps {
  order: Order;
  onClose: () => void;
}

export const ConsignmentTrackerModal: React.FC<ConsignmentTrackerModalProps> = ({ order, onClose }) => {
  const { advanceOrderMilestone } = useWMSStore();

  const getStatusBadgeStyle = (status: string) => {
    switch (status) {
      case 'Delivered':
        return 'bg-emerald-950 text-emerald-300 border-emerald-500/40 font-extrabold';
      case 'Out for Delivery':
        return 'bg-cyan-950 text-cyan-300 border-cyan-500/40 animate-pulse';
      case 'Customs Inspection':
        return 'bg-amber-950 text-amber-300 border-amber-500/40 animate-pulse';
      case 'In Flight':
        return 'bg-purple-950 text-purple-300 border-purple-500/40';
      default:
        return 'bg-blue-950 text-blue-300 border-blue-500/40';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-3xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-5 animate-in fade-in zoom-in duration-200">
        
        {/* Header Bar */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-slate-950 font-black shadow-md shadow-cyan-500/20">
              <Globe className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-white font-mono">
                  Live Consignment Tracker
                </h3>
                <span className="px-2.5 py-0.5 rounded text-[10px] font-mono font-extrabold bg-cyan-950 text-cyan-300 border border-cyan-500/40">
                  {order.waybillNumber}
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono">
                Order {order.orderNumber} • {order.customerName} • {order.exportDestination.state} Branch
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

        {/* Live Carrier Telemetry Card */}
        <div className="p-4 rounded-xl bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-cyan-500/30 flex flex-col md:flex-row items-center justify-between gap-4 font-mono">
          <div className="flex items-center gap-3">
            <div className="p-3 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Plane className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="text-xs text-slate-400 font-sans font-medium">Assigned Freight Carrier</div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                {order.carrierDetails.carrierName}
                <span className="text-xs text-cyan-400 font-normal">({order.carrierDetails.flightDriverId})</span>
              </div>
              <div className="text-[11px] text-slate-400 mt-0.5 flex items-center gap-1">
                <Navigation className="w-3.5 h-3.5 text-cyan-400" />
                <span>Current Checkpoint: <strong className="text-slate-200">{order.carrierDetails.currentCheckpoint}</strong></span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-slate-800 pt-3 md:pt-0">
            <div className="text-right">
              <div className="text-[10px] text-slate-400 font-sans">ETA Countdown</div>
              <div className="text-sm font-black text-cyan-400 flex items-center gap-1 justify-end">
                <Clock className="w-4 h-4 text-cyan-400" />
                {order.carrierDetails.etaCountdownMinutes > 0
                  ? `${order.carrierDetails.etaCountdownMinutes} Mins`
                  : 'Delivered'}
              </div>
            </div>

            <span className={`px-3 py-1 rounded-lg text-xs uppercase font-mono border ${getStatusBadgeStyle(order.carrierDetails.transitStatus)}`}>
              {order.carrierDetails.transitStatus}
            </span>
          </div>
        </div>

        {/* 6-Stage Interactive Milestone Stepper */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs font-mono font-bold text-slate-300">
            <span className="flex items-center gap-1.5">
              <Compass className="w-4 h-4 text-cyan-400" />
              6-STAGE CONSIGNMENT MILESTONE LIFECYCLE
            </span>
            <button
              onClick={() => advanceOrderMilestone(order.id)}
              className="px-3 py-1 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-white text-[11px] font-bold transition-all shadow flex items-center gap-1"
            >
              <span>Advance Milestone</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-2 pt-1">
            {order.trackingMilestones.map((m) => (
              <div
                key={m.stageId}
                className={`p-2.5 rounded-xl border flex flex-col justify-between gap-1.5 transition-all text-left ${
                  m.completed
                    ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300'
                    : m.isCurrent
                    ? 'bg-cyan-950/80 border-cyan-400 text-cyan-200 ring-2 ring-cyan-400/40 animate-pulse'
                    : 'bg-slate-950/60 border-slate-800 text-slate-500'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono font-bold">Stage {m.stageId}</span>
                  {m.completed && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                </div>

                <div className="text-[11px] font-bold leading-tight font-sans text-slate-100">
                  {m.label}
                </div>

                <div className="text-[9px] font-mono text-slate-400 border-t border-white/10 pt-1 mt-1 truncate">
                  {m.location}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Origin-Destination & Route Breakdown Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
          
          {/* Import Origin */}
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-2">
            <div className="flex items-center justify-between text-cyan-400 font-bold border-b border-slate-800 pb-1.5">
              <span className="flex items-center gap-1.5 font-sans">
                <Globe className="w-3.5 h-3.5 text-cyan-400" />
                GLOBAL IMPORT ORIGIN
              </span>
              <span className="text-[10px] text-slate-400">{order.importOrigin.country}</span>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">Supplier Hub:</span>
              <span className="font-bold text-white">{order.importOrigin.hubName}</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">Port Clearance Code:</span>
              <span className="font-bold text-cyan-300">{order.importOrigin.portCode}</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">Carrier Line:</span>
              <span className="text-slate-200">{order.importOrigin.carrierLine}</span>
            </div>
          </div>

          {/* Export Destination (India) */}
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col gap-2">
            <div className="flex items-center justify-between text-emerald-400 font-bold border-b border-slate-800 pb-1.5">
              <span className="flex items-center gap-1.5 font-sans">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" />
                DOMESTIC EXPORT DESTINATION (INDIA)
              </span>
              <span className="text-[10px] text-emerald-300 font-bold">{order.exportDestination.state}</span>
            </div>

            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">Recipient:</span>
              <span className="font-bold text-white">{order.exportDestination.recipientName}</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">Delivery Address:</span>
              <span className="text-slate-200 truncate max-w-[180px]">{order.exportDestination.address}</span>
            </div>
            <div className="flex items-center justify-between text-slate-300">
              <span className="text-slate-400">District & Pincode:</span>
              <span className="text-emerald-300 font-bold">{order.exportDestination.district} - {order.exportDestination.pincode}</span>
            </div>
          </div>

        </div>

        {/* Strict IST Lifecycle Timestamps Footer */}
        <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs font-mono">
          <div>
            <span className="text-slate-400">Order Ingested [IST]: </span>
            <span className="text-slate-200 font-bold">{order.orderIngestedAt || formatIST(order.createdAt)}</span>
          </div>

          <div>
            <span className="text-slate-400">Outbound Dispatched [IST]: </span>
            <span className="text-cyan-300 font-bold">{order.dispatchedAt || 'Processing in Warehouse'}</span>
          </div>

          <div>
            <span className="text-slate-400">Expected Delivery [IST]: </span>
            <span className="text-emerald-400 font-bold">{order.deliveredAt || order.expectedDeliveryAt}</span>
          </div>
        </div>

      </div>
    </div>
  );
};
