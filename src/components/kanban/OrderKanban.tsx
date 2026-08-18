import React from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { OrderCardModal } from './OrderCardModal';
import { Order, OrderStatus } from '../../types/wms';
import { 
  Kanban, 
  Clock, 
  Zap, 
  ChevronRight, 
  ShieldAlert, 
  Globe, 
  MapPin, 
  Plane, 
  Truck 
} from 'lucide-react';

export const OrderKanban: React.FC = () => {
  const { 
    orders, 
    selectedOrderId, 
    setSelectedOrderId, 
    setSelectedTrackingOrderId 
  } = useWMSStore();

  const modalOrder = orders.find((o) => o.id === selectedOrderId);

  const columns: { id: OrderStatus; title: string; color: string }[] = [
    { id: 'pending', title: '1. Order Created', color: 'border-slate-700 text-slate-300' },
    { id: 'allocated', title: '2. Inventory Allocated', color: 'border-blue-500/40 text-blue-300' },
    { id: 'picking', title: '3. Picking Wave', color: 'border-cyan-500/40 text-cyan-300' },
    { id: 'qc', title: '4. QC & Verification', color: 'border-purple-500/40 text-purple-300' },
    { id: 'dispatched', title: '5. Dispatched', color: 'border-emerald-500/40 text-emerald-300' },
  ];

  const backorderedOrders = orders.filter((o) => o.status === 'backordered');

  const getTierBadge = (tier: Order['customerTier']) => {
    switch (tier) {
      case 'VIP':
        return 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black shadow-md shadow-amber-500/20';
      case 'Express':
        return 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold';
      default:
        return 'bg-slate-800 text-slate-300 border border-slate-700';
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-10">
      
      {/* Header Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Kanban className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              Order Fulfillment Kanban Pipeline & Global Consignments
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Multi-Branch Origin-Destination Tracking: Ingestion → Allocation → Pick → QC → Interstate Dispatch
            </p>
          </div>
        </div>

        {backorderedOrders.length > 0 && (
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-red-950/80 text-red-300 border border-red-500/40 text-xs font-mono animate-pulse">
            <ShieldAlert className="w-4 h-4 text-red-400" />
            <span>{backorderedOrders.length} Backordered Orders Waiting Reorder</span>
          </div>
        )}
      </div>

      {/* Backordered Banner if any */}
      {backorderedOrders.length > 0 && (
        <div className="p-4 rounded-2xl bg-red-950/30 border border-red-500/30 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-red-300 flex items-center gap-1.5 font-mono">
              <ShieldAlert className="w-4 h-4 text-red-400" />
              BACKORDERED / PREEMPTED QUEUE (Supplier Reorder Triggered)
            </span>
            <span className="text-[11px] text-red-400/80 font-mono">
              Preempted by higher-priority VIP orders
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {backorderedOrders.map((order) => (
              <div
                key={order.id}
                onClick={() => setSelectedOrderId(order.id)}
                className="p-3 rounded-xl bg-slate-950/80 border border-red-500/40 hover:border-red-400 transition-all cursor-pointer flex flex-col gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white font-mono">{order.orderNumber}</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-mono ${getTierBadge(order.customerTier)}`}>
                    {order.customerTier}
                  </span>
                </div>
                <div className="text-xs text-slate-300 font-semibold">{order.customerName}</div>
                <div className="text-[11px] text-red-400/90 font-mono">
                  {order.backorderReason || 'Stock deficit. Supplier PO dispatched.'}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5-Column Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {columns.map((col) => {
          const colOrders = orders.filter((o) => o.status === col.id);

          return (
            <div
              key={col.id}
              className="glass-panel p-3.5 rounded-2xl flex flex-col gap-3 min-h-[480px] bg-slate-900/40 border-slate-800"
            >
              {/* Column Header */}
              <div className={`flex items-center justify-between pb-2 border-b text-xs font-bold font-mono ${col.color}`}>
                <span>{col.title}</span>
                <span className="px-2 py-0.5 rounded-full bg-slate-950 text-slate-300 border border-slate-800">
                  {colOrders.length}
                </span>
              </div>

              {/* Order Cards List */}
              <div className="flex flex-col gap-2.5 overflow-y-auto max-h-[600px] pr-1">
                {colOrders.length === 0 ? (
                  <div className="p-4 text-center text-[11px] text-slate-500 font-mono border border-dashed border-slate-800 rounded-xl mt-2">
                    No orders in stage
                  </div>
                ) : (
                  colOrders.map((order) => (
                    <div
                      key={order.id}
                      className="group p-3 rounded-xl bg-slate-950/70 hover:bg-slate-900/90 border border-slate-800/80 hover:border-cyan-500/40 transition-all flex flex-col gap-2 shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <span 
                          onClick={() => setSelectedOrderId(order.id)}
                          className="text-xs font-bold text-white font-mono group-hover:text-cyan-300 transition-colors cursor-pointer"
                        >
                          {order.orderNumber}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-mono ${getTierBadge(order.customerTier)}`}>
                          {order.customerTier}
                        </span>
                      </div>

                      <div 
                        onClick={() => setSelectedOrderId(order.id)}
                        className="text-xs font-semibold text-slate-200 truncate cursor-pointer"
                      >
                        {order.customerName}
                      </div>

                      {/* Consignment Metadata Pills */}
                      <div className="flex items-center justify-between gap-1 text-[10px] font-mono bg-slate-900 p-1.5 rounded-lg border border-slate-800/80">
                        <span className="text-cyan-400 flex items-center gap-1 font-bold">
                          <Globe className="w-3 h-3 text-cyan-400" />
                          {order.importOrigin?.country || 'Japan'}
                        </span>
                        <span className="text-slate-500">→</span>
                        <span className="text-emerald-400 flex items-center gap-1 font-bold">
                          <MapPin className="w-3 h-3 text-emerald-400" />
                          {order.exportDestination?.state || 'Telangana'}
                        </span>
                      </div>

                      {/* Waybill Badge & Quick Tracker Trigger */}
                      <div className="flex items-center justify-between pt-1 border-t border-slate-800/60 text-[10px] font-mono">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedTrackingOrderId(order.id);
                          }}
                          className="text-cyan-300 font-bold hover:underline flex items-center gap-1"
                        >
                          <Plane className="w-3 h-3 text-cyan-400" />
                          {order.waybillNumber || 'AWB-89412-IN'}
                        </button>

                        <span className="text-emerald-400 font-bold">${order.totalValue}</span>
                      </div>

                      {/* Picking Progress Bar if Picking */}
                      {order.status === 'picking' && (
                        <div className="w-full bg-slate-900 rounded-full h-1.5 overflow-hidden mt-1">
                          <div
                            className="bg-cyan-400 h-full rounded-full transition-all"
                            style={{ width: `${order.pickingProgress || 40}%` }}
                          ></div>
                        </div>
                      )}

                      {/* Card Details Link */}
                      <div 
                        onClick={() => setSelectedOrderId(order.id)}
                        className="flex items-center justify-between pt-1 text-[10px] text-slate-400 hover:text-cyan-300 cursor-pointer font-semibold"
                      >
                        <span>View Order Passport</span>
                        <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  ))
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Order Detail Modal */}
      {modalOrder && <OrderCardModal order={modalOrder} onClose={() => setSelectedOrderId(null)} />}

    </div>
  );
};
