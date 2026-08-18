import React from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { AuditStream } from './AuditStream';
import { calculatePredictiveVelocity } from '../../engine/decisionEngine';
import { 
  ShoppingBag, 
  CheckCircle2, 
  Clock, 
  Gauge, 
  AlertTriangle, 
  UserCheck, 
  Zap, 
  TrendingUp, 
  ChevronRight, 
  Truck 
} from 'lucide-react';

export const CommandCenter: React.FC = () => {
  const { getKPIStats, orders, pickers, skus, purchaseOrders, setActiveTab, setSelectedOrderId } = useWMSStore();
  const stats = getKPIStats();

  const vipOrders = orders.filter((o) => (o.customerTier === 'VIP' || o.customerTier === 'Enterprise') && o.status !== 'dispatched');
  const backorders = orders.filter((o) => o.status === 'backordered');

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-10">
      
      {/* Executive KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        
        {/* KPI 1: Active Orders */}
        <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Active Pipeline Orders</span>
            <div className="p-2 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white">{stats.activeOrders}</div>
            <div className="flex items-center gap-2 mt-1.5 text-[11px] text-slate-400">
              <span className="text-amber-400 font-bold">{vipOrders.length} High Priority</span>
              <span>•</span>
              <span className="text-red-400 font-bold">{backorders.length} Backorders</span>
            </div>
          </div>
        </div>

        {/* KPI 2: SLA Fulfillment Rate */}
        <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">SLA Fulfillment Rate</span>
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-emerald-400">{stats.fulfillmentRate}%</div>
            <div
              role="progressbar"
              aria-label="SLA Fulfillment Rate"
              aria-valuenow={stats.fulfillmentRate}
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden"
            >
              <div
                className="bg-emerald-400 h-full rounded-full transition-all duration-500"
                style={{ width: `${stats.fulfillmentRate}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* KPI 3: Avg Pick Time */}
        <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Avg Pick Cycle</span>
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-white">2.3 <span className="text-xs text-slate-400 font-normal">mins</span></div>
            <p className="text-[11px] text-emerald-400 mt-1 font-medium font-mono">
              ⚡ A* Pathfinding Active
            </p>
          </div>
        </div>

        {/* KPI 4: Dynamic Bottleneck Index & Exact Stage Flag */}
        <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Bottleneck Index</span>
            <div className="p-2 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Gauge className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-black ${stats.bottleneckIndex > 50 ? 'text-amber-400' : 'text-cyan-400'}`}>
                {stats.bottleneckIndex}
              </span>
              <span className="text-xs text-slate-500 font-mono">/ 100</span>
            </div>
            <div
              role="progressbar"
              aria-label="Bottleneck Index"
              aria-valuenow={stats.bottleneckIndex}
              aria-valuemin={0}
              aria-valuemax={100}
              className="w-full bg-slate-800 rounded-full h-1.5 mt-2 overflow-hidden"
            >
              <div
                className={`h-full rounded-full transition-all duration-500 ${stats.bottleneckIndex > 50 ? 'bg-amber-400' : 'bg-cyan-400'}`}
                style={{ width: `${stats.bottleneckIndex}%` }}
              ></div>
            </div>
            <p className="text-[11px] font-bold text-amber-300 mt-1 truncate font-mono">
              Stage: {stats.bottleneckStage}
            </p>
          </div>
        </div>

        {/* KPI 5: Critical Stockout & Quarantine Alerts */}
        <div className="glass-card p-4 rounded-2xl flex flex-col justify-between border-slate-800">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Critical Alerts</span>
            <div className="p-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="text-2xl font-black text-red-400">{stats.criticalAlertsCount}</div>
            <p className="text-[11px] text-slate-400 mt-1">
              {stats.criticalAlertsCount > 0 ? 'Quarantine / Backorder Blocks' : 'Zero critical blocks'}
            </p>
          </div>
        </div>

      </div>

      {/* Middle Section: Active Pickers & Inbound Dock Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Active Autonomous Pickers */}
        <div className="glass-panel p-5 rounded-2xl flex flex-col gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <UserCheck className="w-4 h-4 text-cyan-400" />
              Active Autonomous Pickers
            </h3>
            <button
              onClick={() => setActiveTab('floor-map')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
            >
              Floor View <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {pickers.map((picker) => (
              <div
                key={picker.id}
                className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between"
              >
                <div>
                  <div className="text-xs font-bold text-slate-200">{picker.name}</div>
                  <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                    Grid Pos: ({picker.currentLocation.x}, {picker.currentLocation.y}) • Traveled: {picker.totalTravelDistance}m
                  </div>
                </div>
                <span
                  className={`px-2 py-0.5 text-[10px] font-bold font-mono rounded-full ${
                    picker.status === 'picking'
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {picker.status.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Inbound Procurement & Stock Reordering Summary */}
        <div className="lg:col-span-2 glass-panel p-5 rounded-2xl flex flex-col gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Truck className="w-4 h-4 text-cyan-400" />
              Inbound Procurement & Automated Backfill POs
            </h3>
            <button
              onClick={() => setActiveTab('procurement')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
            >
              Procurement Dock <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {purchaseOrders.slice(0, 4).map((po) => {
              const sku = skus.find((s) => s.id === po.skuId);
              return (
                <div
                  key={po.id}
                  className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col gap-2 font-mono"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-cyan-400">{po.poNumber}</span>
                    <span className="px-2 py-0.5 text-[10px] font-bold uppercase rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                      {po.stage.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="text-xs font-bold text-slate-200 truncate">{sku ? sku.name : po.skuId}</div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>Qty: +{po.quantity}</span>
                    <span>Target: {po.targetBinId}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

      </div>

      {/* Main Real-Time Audit Stream Component */}
      <div className="w-full">
        <AuditStream />
      </div>

    </div>
  );
};
