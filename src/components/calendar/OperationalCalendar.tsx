import React, { useState } from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { CalendarLogisticsEvent } from '../../types/wms';
import { 
  Calendar as CalendarIcon, 
  Clock, 
  Globe, 
  Truck, 
  Zap, 
  Filter, 
  ChevronLeft, 
  ChevronRight, 
  MapPin, 
  Building2, 
  CheckCircle2 
} from 'lucide-react';
import { formatISTDate, formatISTTime } from '../../utils/timeUtils';

export const OperationalCalendar: React.FC = () => {
  const { calendarEvents, orders, setSelectedTrackingOrderId } = useWMSStore();
  const [filterType, setFilterType] = useState<string>('all');
  const [stateFilter, setStateFilter] = useState<string>('all');

  const filteredEvents = calendarEvents.filter((evt) => {
    if (filterType === 'import_arrival' && evt.type !== 'import_arrival') return false;
    if (filterType === 'vip_sla' && evt.type !== 'vip_sla') return false;
    if (filterType === 'export_dispatch' && evt.type !== 'export_dispatch') return false;

    if (stateFilter !== 'all') {
      return evt.hubOrState.toLowerCase().includes(stateFilter.toLowerCase());
    }
    return true;
  });

  const getEventBadge = (type: CalendarLogisticsEvent['type']) => {
    switch (type) {
      case 'vip_sla':
        return 'bg-amber-950/80 text-amber-300 border-amber-500/40 font-extrabold';
      case 'import_arrival':
        return 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40 font-bold';
      case 'export_dispatch':
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40 font-bold';
      default:
        return 'bg-blue-950/80 text-blue-300 border-blue-500/40';
    }
  };

  const getEventIcon = (type: CalendarLogisticsEvent['type']) => {
    switch (type) {
      case 'vip_sla':
        return <Zap className="w-4 h-4 text-amber-400 fill-amber-400" />;
      case 'import_arrival':
        return <Globe className="w-4 h-4 text-cyan-400" />;
      case 'export_dispatch':
        return <Truck className="w-4 h-4 text-emerald-400" />;
      default:
        return <Clock className="w-4 h-4 text-blue-400" />;
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-7xl mx-auto w-full pb-10">
      
      {/* Header Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <CalendarIcon className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              IST Operational Logistics & Dispatch Calendar
            </h2>
            <p className="text-xs text-slate-400 font-mono">
              Indian Standard Time (UTC+5:30) • Import Arrivals, VIP Cutoffs & Interstate Dispatches
            </p>
          </div>
        </div>

        {/* Timezone Badge */}
        <div className="flex items-center gap-2 font-mono text-xs">
          <span className="px-3 py-1.5 rounded-xl bg-emerald-950 text-emerald-300 border border-emerald-500/30 font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            TIMEZONE: IST (UTC+5:30 / Mumbai)
          </span>
        </div>
      </div>

      {/* Filter & Control Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        
        {/* Category Filters */}
        <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0 ml-1" />
          {[
            { id: 'all', label: 'All Operational Events' },
            { id: 'import_arrival', label: 'Global Imports' },
            { id: 'vip_sla', label: 'VIP SLA Cutoffs' },
            { id: 'export_dispatch', label: 'State Dispatches' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilterType(f.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                filterType === f.id
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/20'
                  : 'text-slate-400 hover:text-slate-200 bg-slate-950 border border-slate-800'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* State Branch Dropdown */}
        <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-800 text-xs font-mono w-full sm:w-auto">
          <MapPin className="w-4 h-4 text-cyan-400 ml-1" />
          <select
            value={stateFilter}
            onChange={(e) => setStateFilter(e.target.value)}
            className="bg-transparent text-slate-200 focus:outline-none cursor-pointer pr-2 font-semibold"
          >
            <option value="all" className="bg-slate-900 text-white">All Indian Branches</option>
            <option value="Telangana" className="bg-slate-900 text-white">Telangana (Hyderabad)</option>
            <option value="Karnataka" className="bg-slate-900 text-white">Karnataka (Bengaluru)</option>
            <option value="Maharashtra" className="bg-slate-900 text-white">Maharashtra (Mumbai)</option>
            <option value="Gujarat" className="bg-slate-900 text-white">Gujarat (Vadodara)</option>
            <option value="Delhi NCR" className="bg-slate-900 text-white">Delhi NCR Hub</option>
          </select>
        </div>

      </div>

      {/* Main Logistics Calendar Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredEvents.map((evt) => (
          <div
            key={evt.id}
            className="group p-4 rounded-2xl glass-panel bg-slate-900/60 hover:bg-slate-900/90 border border-slate-800/80 hover:border-cyan-500/40 transition-all flex flex-col gap-3 shadow-md"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-slate-950 border border-slate-800">
                  {getEventIcon(evt.type)}
                </div>
                <span className="text-xs font-bold text-white font-mono">
                  {formatISTDate(evt.date)}
                </span>
              </div>

              <span className={`px-2.5 py-0.5 rounded text-[10px] font-mono border uppercase ${getEventBadge(evt.type)}`}>
                {evt.type.replace('_', ' ')}
              </span>
            </div>

            <div>
              <h4 className="text-sm font-bold text-slate-100 group-hover:text-cyan-300 transition-colors font-sans">
                {evt.title}
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed mt-1">
                {evt.details}
              </p>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs font-mono">
              <div className="flex items-center gap-1 text-cyan-400 font-bold">
                <Clock className="w-3.5 h-3.5" />
                <span>{evt.timeIST}</span>
              </div>

              <div className="text-slate-400 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-slate-500" />
                <span>{evt.hubOrState}</span>
              </div>
            </div>

            {evt.orderId && (
              <button
                onClick={() => setSelectedTrackingOrderId(evt.orderId!)}
                className="w-full mt-1 py-2 rounded-xl bg-cyan-950 hover:bg-cyan-900 text-cyan-300 border border-cyan-500/30 text-xs font-mono font-bold transition-all flex items-center justify-center gap-1"
              >
                <span>Track Waybill Consignment →</span>
              </button>
            )}

          </div>
        ))}
      </div>

    </div>
  );
};
