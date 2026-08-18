import React from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { 
  Zap, 
  LayoutDashboard, 
  Map, 
  Kanban, 
  PackageSearch, 
  Truck, 
  PlusCircle, 
  ShieldAlert, 
  Info, 
  Globe, 
  Calendar 
} from 'lucide-react';

interface HeaderProps {
  onOpenCreateOrder: () => void;
  onOpenAbout: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenCreateOrder, onOpenAbout }) => {
  const { activeTab, setActiveTab, getKPIStats, setIsVipModalOpen } = useWMSStore();
  const stats = getKPIStats();

  return (
    <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-6 py-3">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand & Status Indicator */}
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 shadow-lg shadow-cyan-500/20 text-slate-950 font-black">
            <Zap className="w-6 h-6 text-slate-950 stroke-[2.5]" />
            <span className="absolute -top-1 -right-1 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                Nexus<span className="text-cyan-400 font-extrabold">WMS</span>
              </h1>
              <span className="px-2 py-0.5 text-[10px] font-mono font-semibold uppercase tracking-wider bg-cyan-950/80 text-cyan-300 border border-cyan-500/30 rounded-full">
                IST Logistics Hub (UTC+5:30)
              </span>
            </div>
            <p className="text-xs text-slate-400 font-medium">
              Multi-Branch Global Logistics & Autonomous Fulfillment Operations
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center p-1 bg-slate-950/80 rounded-xl border border-slate-800 text-xs font-semibold overflow-x-auto max-w-full" aria-label="Main Navigation">
          <button
            type="button"
            role="button"
            aria-label="Command Center"
            onClick={() => setActiveTab('command-center')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all shrink-0 focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none ${
              activeTab === 'command-center'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            <span>Command Center</span>
          </button>

          <button
            type="button"
            role="button"
            aria-label="2D Floor Map"
            onClick={() => setActiveTab('floor-map')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all shrink-0 focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none ${
              activeTab === 'floor-map'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Map className="w-4 h-4" />
            <span>2D Floor Map</span>
          </button>

          <button
            type="button"
            role="button"
            aria-label="Order Pipeline"
            onClick={() => setActiveTab('kanban')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all shrink-0 focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none ${
              activeTab === 'kanban'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Kanban className="w-4 h-4" />
            <span>Order Pipeline</span>
            {stats.activeOrders > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-slate-900/60 text-slate-200 text-[10px] rounded-full font-mono">
                {stats.activeOrders}
              </span>
            )}
          </button>

          <button
            type="button"
            role="button"
            aria-label="IST Calendar"
            onClick={() => setActiveTab('calendar')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all shrink-0 focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none ${
              activeTab === 'calendar'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Calendar className="w-4 h-4" />
            <span>IST Calendar</span>
          </button>

          <button
            type="button"
            role="button"
            aria-label="Inbound Dock"
            onClick={() => setActiveTab('procurement')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all shrink-0 focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none ${
              activeTab === 'procurement'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <Truck className="w-4 h-4" />
            <span>Inbound Dock</span>
            {stats.inboundPOCount > 0 && (
              <span className="ml-1 px-1.5 py-0.2 bg-cyan-950 text-cyan-300 border border-cyan-500/30 text-[10px] rounded-full font-mono">
                {stats.inboundPOCount} POs
              </span>
            )}
          </button>

          <button
            type="button"
            role="button"
            aria-label="SKU Velocity"
            onClick={() => setActiveTab('inventory')}
            className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-all shrink-0 focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none ${
              activeTab === 'inventory'
                ? 'bg-cyan-500 text-slate-950 shadow-md shadow-cyan-500/20 font-bold'
                : 'text-slate-400 hover:text-white hover:bg-slate-900'
            }`}
          >
            <PackageSearch className="w-4 h-4" />
            <span>SKU Velocity</span>
          </button>
        </nav>

        {/* Quick Action Buttons & Alerts Badge */}
        <div className="flex items-center gap-2">
          {stats.criticalAlertsCount > 0 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-medium animate-pulse">
              <ShieldAlert className="w-4 h-4 text-amber-400" />
              <span>{stats.criticalAlertsCount} Alerts</span>
            </div>
          )}

          <button
            type="button"
            role="button"
            aria-label="VIP Surge"
            onClick={() => setIsVipModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 rounded-lg text-xs font-black shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>VIP Surge</span>
          </button>

          <button
            type="button"
            role="button"
            aria-label="New Order"
            onClick={onOpenCreateOrder}
            className="flex items-center gap-2 px-3 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-lg text-xs font-semibold shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Order</span>
          </button>

          <button
            type="button"
            role="button"
            aria-label="About NexusWMS"
            onClick={onOpenAbout}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 rounded-lg text-xs font-bold shadow-md transition-all hover:scale-[1.02] active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none"
          >
            <Info className="w-4 h-4 text-cyan-400" />
            <span>ABOUT</span>
          </button>
        </div>

      </div>
    </header>
  );
};
