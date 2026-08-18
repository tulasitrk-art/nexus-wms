import React from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { 
  Flame, 
  Zap, 
  AlertOctagon, 
  Layers, 
  RotateCcw, 
  Activity, 
  CheckCircle2, 
  Info, 
  Truck 
} from 'lucide-react';

export const ChaosSandbox: React.FC = () => {
  const { 
    setIsVipModalOpen, 
    flagDamagedBin, 
    injectBulkSurge, 
    resetToBaseline,
    getKPIStats,
    setActiveTab 
  } = useWMSStore();

  const stats = getKPIStats();

  return (
    <aside className="w-full lg:w-80 bg-slate-900/80 backdrop-blur-md border-b lg:border-b-0 lg:border-r border-slate-800 p-4 flex flex-col gap-5 shrink-0">
      {/* Sandbox Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-red-500/10 text-red-400 border border-red-500/20">
            <Flame className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-white flex items-center gap-1.5">
              Chaos Sandbox
            </h2>
            <p className="text-[11px] text-slate-400 font-mono">Live Judge Demo Control</p>
          </div>
        </div>
        <span className="px-2 py-0.5 text-[10px] font-bold font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-500/30 rounded-full">
          LIVE DEMO
        </span>
      </div>

      {/* Scenario Buttons */}
      <div className="flex flex-col gap-3">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          Crisis Simulation Engine
        </p>

        {/* 1. VIP Flash Order (Stock Deficit) */}
        <button
          type="button"
          role="button"
          aria-label="VIP Flash Order Surge"
          onClick={() => setIsVipModalOpen(true)}
          className="group relative flex flex-col p-3 rounded-xl bg-gradient-to-br from-amber-500/10 to-orange-500/5 hover:from-amber-500/20 hover:to-orange-500/10 border border-amber-500/30 text-left transition-all hover:scale-[1.01] active:scale-[0.99] shadow-sm hover:shadow-amber-500/10 focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none"
        >
          <div className="flex items-center justify-between w-full mb-1">
            <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-amber-400 fill-amber-400/20 group-hover:scale-110 transition-transform" />
              VIP Flash Order Surge
            </span>
            <span className="text-[10px] font-mono text-amber-400 bg-amber-950/90 px-1.5 py-0.5 rounded border border-amber-500/30">
              Interactive Preemption
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">
            Open VIP Order Surge modal with presets & custom builder. Triggers stock preemption & automated PO backfill.
          </p>
        </button>

        {/* 2. Flag Damaged Bin */}
        <button
          type="button"
          role="button"
          aria-label="Quarantine Bin (BIN-A1-03)"
          onClick={() => {
            flagDamagedBin('BIN-A1-03');
            setActiveTab('floor-map');
          }}
          className="group relative flex flex-col p-3 rounded-xl bg-gradient-to-br from-purple-500/10 to-pink-500/5 hover:from-purple-500/20 hover:to-pink-500/10 border border-purple-500/30 text-left transition-all hover:scale-[1.01] active:scale-[0.99] shadow-sm hover:shadow-purple-500/10 focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none"
        >
          <div className="flex items-center justify-between w-full mb-1">
            <span className="text-xs font-bold text-purple-300 flex items-center gap-1.5">
              <AlertOctagon className="w-4 h-4 text-purple-400 group-hover:scale-110 transition-transform" />
              Quarantine Bin (BIN-A1-03)
            </span>
            <span className="text-[10px] font-mono text-purple-400 bg-purple-950/90 px-1.5 py-0.5 rounded border border-purple-500/30">
              Live Reroute
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">
            Locks BIN-A1-03 in purple quarantine state. Instantly recalculates A* pick trajectory without interrupting wave.
          </p>
        </button>

        {/* 3. Bulk Order Surge */}
        <button
          type="button"
          role="button"
          aria-label="Bulk Order Surge (25 Orders)"
          onClick={injectBulkSurge}
          className="group relative flex flex-col p-3 rounded-xl bg-gradient-to-br from-cyan-500/10 to-blue-500/5 hover:from-cyan-500/20 hover:to-blue-500/10 border border-cyan-500/30 text-left transition-all hover:scale-[1.01] active:scale-[0.99] shadow-sm hover:shadow-cyan-500/10 focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none"
        >
          <div className="flex items-center justify-between w-full mb-1">
            <span className="text-xs font-bold text-cyan-300 flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-cyan-400 group-hover:scale-110 transition-transform" />
              Bulk Order Surge (25 Orders)
            </span>
            <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/90 px-1.5 py-0.5 rounded border border-cyan-500/30">
              Batching
            </span>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">
            Injects 25 concurrent orders to test high-density picking allocation and dynamic Bottleneck Index gauge.
          </p>
        </button>

        {/* 4. Reset Baseline */}
        <button
          type="button"
          role="button"
          aria-label="Reset Baseline State"
          onClick={resetToBaseline}
          className="flex items-center justify-center gap-2 p-2.5 rounded-xl bg-slate-800/80 hover:bg-slate-800 text-slate-300 border border-slate-700 text-xs font-semibold transition-all hover:text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none"
        >
          <RotateCcw className="w-4 h-4 text-slate-400" />
          <span>Reset Baseline State</span>
        </button>
      </div>

      {/* Real-time System Telemetry Box */}
      <div className="mt-auto p-3 rounded-xl bg-slate-950/60 border border-slate-800 flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-slate-300 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            Live Decision Engine
          </span>
          <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            ACTIVE
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono">
          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-slate-400 text-[10px]">Bottleneck</div>
            <div className={`font-bold ${stats.bottleneckIndex > 50 ? 'text-amber-400' : 'text-emerald-400'}`}>
              {stats.bottleneckIndex} / 100
            </div>
            <div className="text-[9px] text-slate-500 truncate mt-0.5">{stats.bottleneckStage}</div>
          </div>
          <div className="p-2 rounded-lg bg-slate-900 border border-slate-800">
            <div className="text-slate-400 text-[10px]">SLA Fulfillment</div>
            <div className="font-bold text-cyan-400">{stats.fulfillmentRate}%</div>
            <div className="text-[9px] text-slate-500 truncate mt-0.5">Target &lt; 30m</div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-[10px] text-slate-400 bg-slate-900/80 p-2 rounded border border-slate-800">
          <Info className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
          <span>Click any crisis button to trigger real-time AI decision engine resolution.</span>
        </div>
      </div>
    </aside>
  );
};
