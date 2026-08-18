import React, { useState } from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { DecisionLog, LogType } from '../../types/wms';
import { 
  Zap, 
  AlertTriangle, 
  RotateCcw, 
  Package, 
  ShieldAlert, 
  Activity, 
  Filter, 
  CheckCircle2, 
  Info, 
  Truck 
} from 'lucide-react';
import { formatISTTimestamp } from '../../utils/timeUtils';

export const AuditStream: React.FC = () => {
  const { logs, setSelectedOrderId, setSelectedBinId, setActiveTab } = useWMSStore();
  const [filterType, setFilterType] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filteredLogs = logs.filter((log) => {
    if (filterType === 'preemption' && log.type !== 'preemption') return false;
    if (filterType === 'reroute' && log.type !== 'reroute') return false;
    if (filterType === 'reorder' && log.type !== 'reorder') return false;
    if (filterType === 'qc_exception' && log.type !== 'qc_exception') return false;
    if (filterType === 'inbound' && log.type !== 'inbound') return false;

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();
      return (
        log.message.toLowerCase().includes(term) ||
        (log.detail && log.detail.toLowerCase().includes(term))
      );
    }
    return true;
  });

  const getLogIcon = (type: LogType) => {
    switch (type) {
      case 'preemption':
        return <Zap className="w-4 h-4 text-amber-400 fill-amber-400/20" />;
      case 'reroute':
        return <RotateCcw className="w-4 h-4 text-cyan-400" />;
      case 'reorder':
        return <Package className="w-4 h-4 text-blue-400" />;
      case 'qc_exception':
        return <ShieldAlert className="w-4 h-4 text-purple-400" />;
      case 'inbound':
        return <Truck className="w-4 h-4 text-emerald-400" />;
      case 'surge':
        return <AlertTriangle className="w-4 h-4 text-orange-400" />;
      default:
        return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
    }
  };

  const getLogBadgeStyle = (severity: DecisionLog['severity']) => {
    switch (severity) {
      case 'critical':
        return 'bg-purple-950/80 text-purple-300 border-purple-500/40';
      case 'warning':
        return 'bg-amber-950/80 text-amber-300 border-amber-500/40';
      case 'success':
        return 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div aria-live="polite" aria-label="Autonomous AI Decision & Audit Stream" className="flex flex-col h-full bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800/80 overflow-hidden shadow-xl">
      {/* Stream Header */}
      <div className="p-4 border-b border-slate-800/80 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 bg-slate-900/40">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Autonomous AI Decision & Audit Stream
            </h3>
            <p className="text-[11px] text-slate-400 font-mono">
              Explainable AI Real-Time Preemption, Reroute & Inbound Event Log
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="flex items-center gap-2 flex-wrap">
          <input
            type="text"
            placeholder="Search audit stream..."
            aria-label="Search audit stream"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="px-3 py-1 bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none focus:border-cyan-500"
          />

          <div className="flex items-center gap-1 overflow-x-auto max-w-full">
            <Filter className="w-3 h-3 text-slate-400 shrink-0 ml-1" />
            {[
              { id: 'all', label: 'All' },
              { id: 'preemption', label: 'Preemptions' },
              { id: 'reroute', label: 'Reroutes' },
              { id: 'inbound', label: 'Inbound POs' },
              { id: 'reorder', label: 'Reorders' },
              { id: 'qc_exception', label: 'QC Alerts' },
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                role="button"
                aria-label={`Filter by ${f.label}`}
                onClick={() => setFilterType(f.id)}
                className={`px-2 py-1 rounded-lg text-[11px] font-medium transition-all shrink-0 focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none ${
                  filterType === f.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold'
                    : 'text-slate-400 hover:text-slate-200 bg-slate-800/50 hover:bg-slate-800 border border-transparent'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Log Feed */}
      <div aria-live="polite" className="flex-1 overflow-y-auto p-4 flex flex-col gap-2.5 max-h-[520px]">
        {filteredLogs.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center text-slate-500">
            <Info className="w-8 h-8 mb-2 opacity-50" />
            <p className="text-xs">No decision events matching current filter.</p>
          </div>
        ) : (
          filteredLogs.map((log) => (
            <div
              key={log.id}
              className="group p-3.5 rounded-xl bg-slate-950/60 hover:bg-slate-900/90 border border-slate-800/70 hover:border-cyan-500/30 transition-all shadow-sm flex flex-col gap-2"
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-slate-900 border border-slate-800">
                    {getLogIcon(log.type)}
                  </div>
                  <span className="text-xs font-bold text-slate-100 group-hover:text-cyan-300 transition-colors">
                    {log.message}
                  </span>
                </div>
                <div className="flex items-center gap-2 font-mono">
                  <span className="px-2 py-0.5 rounded text-[9px] bg-emerald-950 text-emerald-400 border border-emerald-500/30 font-bold">
                    {log.status || 'Resolved Autonomously'}
                  </span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${getLogBadgeStyle(log.severity)}`}>
                    {formatISTTimestamp(log.timestamp)}
                  </span>
                </div>
              </div>

              {log.detail && (
                <p className="text-xs text-slate-400 font-normal leading-relaxed pl-8">
                  {log.detail}
                </p>
              )}

              {/* Related Entity Tags */}
              <div className="flex items-center gap-2 pl-8 pt-1">
                {log.affectedOrderId && (
                  <button
                    onClick={() => {
                      setSelectedOrderId(log.affectedOrderId!);
                      setActiveTab('kanban');
                    }}
                    className="px-2 py-0.5 rounded bg-blue-950/60 hover:bg-blue-900/80 text-blue-300 border border-blue-500/30 text-[10px] font-mono transition-all"
                  >
                    View Order Details →
                  </button>
                )}
                {log.affectedBinId && (
                  <button
                    onClick={() => {
                      setSelectedBinId(log.affectedBinId!);
                      setActiveTab('floor-map');
                    }}
                    className="px-2 py-0.5 rounded bg-purple-950/60 hover:bg-purple-900/80 text-purple-300 border border-purple-500/30 text-[10px] font-mono transition-all"
                  >
                    Inspect Bin {log.affectedBinId} →
                  </button>
                )}
                {log.affectedPoId && (
                  <button
                    onClick={() => setActiveTab('procurement')}
                    className="px-2 py-0.5 rounded bg-emerald-950/60 hover:bg-emerald-900/80 text-emerald-300 border border-emerald-500/30 text-[10px] font-mono transition-all"
                  >
                    View Inbound PO →
                  </button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
