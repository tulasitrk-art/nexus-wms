import React, { useState } from 'react';
import { 
  X, 
  Info, 
  User, 
  Code2, 
  Cpu, 
  Zap, 
  Map, 
  Kanban, 
  Truck, 
  ShieldCheck, 
  Activity, 
  Wrench, 
  Flame, 
  CheckCircle2, 
  GraduationCap, 
  Calendar, 
  Award, 
  Sparkles 
} from 'lucide-react';

interface AboutModalProps {
  onClose: () => void;
}

export const AboutModal: React.FC<AboutModalProps> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'app' | 'developer'>('app');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-5 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 text-slate-950 shadow-md shadow-cyan-500/20 font-black">
              <Info className="w-5 h-5 text-slate-950" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                Nexus<span className="text-cyan-400 font-extrabold">WMS</span> System Directory
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                System Documentation & Developer Profile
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

        {/* Tab Navigation */}
        <div className="grid grid-cols-2 p-1 bg-slate-950 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveTab('app')}
            className={`py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeTab === 'app'
                ? 'bg-cyan-500 text-slate-950 font-extrabold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Cpu className="w-4 h-4" />
            <span>ABOUT APPLICATION</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('developer')}
            className={`py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeTab === 'developer'
                ? 'bg-cyan-500 text-slate-950 font-extrabold shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <User className="w-4 h-4" />
            <span>ABOUT DESIGNER / DEVELOPER</span>
          </button>
        </div>

        {/* SECTION 1: ABOUT APPLICATION */}
        {activeTab === 'app' && (
          <div className="flex flex-col gap-4 max-h-[460px] overflow-y-auto pr-1">
            
            {/* Overview Banner */}
            <div className="p-4 rounded-xl bg-gradient-to-r from-cyan-950/60 to-blue-950/60 border border-cyan-500/30 flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-bold font-mono text-cyan-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  Nexus WMS v3.0 — Autonomous Intelligent Warehouse Management System
                </h4>
                <span className="px-2 py-0.5 text-[10px] font-mono text-emerald-400 bg-emerald-950/80 rounded border border-emerald-500/30 font-bold">
                  PRODUCTION GRADE
                </span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed font-sans">
                Nexus WMS is an advanced, production-grade autonomous warehouse management and fulfillment engine designed to handle real-time inventory allocation, A* trajectory pathfinding, VIP order preemption, granular damage ledgers, 4-step procurement receiving, and explainable AI audit logging.
              </p>
            </div>

            {/* How to Use Guide */}
            <div className="flex flex-col gap-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Code2 className="w-4 h-4 text-cyan-400" />
                How to Use & Key Feature Breakdown
              </h4>

              <div className="grid grid-cols-1 gap-2.5 text-xs">
                
                {/* 1. Command Center */}
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col gap-1">
                  <span className="font-bold text-cyan-300 font-mono flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5 text-cyan-400" />
                    1. Executive Command Center & Dynamic Bottleneck Gauge
                  </span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Monitors live fulfillment rates, active order counts, and SLA targets. Computes a real-time Bottleneck Index (0-100) using queue density and worker capacity, dynamically flagging the exact bottleneck stage (<span className="text-amber-400 font-bold">Picking</span>, <span className="text-purple-400 font-bold">QC / Packing</span>, or <span className="text-blue-400 font-bold">Loading Dock</span>).
                  </p>
                </div>

                {/* 2. 2D Floor Map & A* Pathfinding */}
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col gap-1">
                  <span className="font-bold text-cyan-300 font-mono flex items-center gap-1.5">
                    <Map className="w-3.5 h-3.5 text-cyan-400" />
                    2. Interactive 2D Floor Map & A* Pathfinding Trajectory
                  </span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Renders a 2D grid warehouse floor with 4 aisles. Uses A* shortest path algorithm navigating obstacles from Entry (0,0) to target bins and Dispatch Dock (8,0). Highlights active pick bins with cyan <span className="text-cyan-400 font-bold">PICK TARGET</span> pins and distance telemetry in meters.
                  </p>
                </div>

                {/* 3. Granular Damage & Quarantine */}
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col gap-1">
                  <span className="font-bold text-amber-300 font-mono flex items-center gap-1.5">
                    <Wrench className="w-3.5 h-3.5 text-amber-400" />
                    3. Granular Damage Engine & FIFO Lot Tracking
                  </span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Offers 2-tier damage handling: <span className="text-amber-300 font-bold">Item-Level Unit Decrement</span> (decrements damaged stock while keeping bin active) and <span className="text-purple-300 font-bold">Bin-Level Contamination</span> (locks bin to QUARANTINED purple state & triggers live mid-wave pick rerouting). Tracks Lot IDs, expiry dates, and inbound timestamps for FIFO allocation.
                  </p>
                </div>

                {/* 4. VIP Preemption */}
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col gap-1">
                  <span className="font-bold text-amber-400 font-mono flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                    4. Interactive VIP Order Surge & Preemption Engine
                  </span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Interactive modal with Quick Scenario Presets and Custom Order Builder. Evaluates stock deficits, automatically de-allocates stock from lower-priority standard orders, transitions preempted orders to <span className="text-red-400 font-bold">Backordered</span>, and dispatches automated Supplier Purchase Orders (POs) to backfill inventory.
                  </p>
                </div>

                {/* 5. Inbound Procurement */}
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col gap-1">
                  <span className="font-bold text-emerald-400 font-mono flex items-center gap-1.5">
                    <Truck className="w-3.5 h-3.5 text-emerald-400" />
                    5. Realistic 4-Step Inbound Procurement Pipeline
                  </span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Manages inbound shipments across 4 stages: <span className="text-blue-400 font-bold">PO Generated</span> → <span className="text-cyan-400 font-bold">In Transit</span> → <span className="text-amber-400 font-bold">Dock Receiving (Barcode Intake Scan)</span> → <span className="text-emerald-400 font-bold">Putaway & Shelf Scan</span>. Stock becomes available for picking strictly after putaway barcode confirmation.
                  </p>
                </div>

                {/* 6. 5-Stage Kanban */}
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col gap-1">
                  <span className="font-bold text-cyan-300 font-mono flex items-center gap-1.5">
                    <Kanban className="w-3.5 h-3.5 text-cyan-400" />
                    6. 5-Stage Fulfillment Kanban & QC Packing Station
                  </span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Smooth forward and backward transitions through: Order Created → Inventory Allocated → Picking Wave → QC & Verification (Barcode Scanner, Box Size Recommendation Engine, Carrier Selection) → Dispatched (Digital Carrier Tracking Passport Generator).
                  </p>
                </div>

                {/* 7. Audit Stream */}
                <div className="p-3 rounded-xl bg-slate-950/70 border border-slate-800 flex flex-col gap-1">
                  <span className="font-bold text-slate-200 font-mono flex items-center gap-1.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    7. Explainable Autonomous AI Decision & Audit Feed
                  </span>
                  <p className="text-slate-400 text-[11px] leading-relaxed">
                    Records every automated system decision in real time with timestamp, event trigger, detailed reasoning, and <span className="text-emerald-400 font-bold">Resolved Autonomously</span> status. Filterable by preemption, reroute, inbound PO, and reorders.
                  </p>
                </div>

              </div>
            </div>

          </div>
        )}

        {/* SECTION 2: ABOUT DESIGNER / DEVELOPER */}
        {activeTab === 'developer' && (
          <div className="flex flex-col gap-4 max-h-[460px] overflow-y-auto pr-1">
            
            {/* Developer Card Profile */}
            <div className="p-5 rounded-2xl bg-gradient-to-br from-cyan-950/80 via-slate-900 to-blue-950/80 border border-cyan-500/40 flex flex-col gap-4 shadow-lg">
              
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-slate-950 font-black text-2xl shadow-lg shadow-cyan-500/30 shrink-0">
                  TK
                </div>
                <div>
                  <h4 className="text-lg font-black text-white font-sans tracking-tight">
                    Tulasi Ram Kumar Kadajari
                  </h4>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-cyan-500 text-slate-950 shadow">
                      AI / ML Engineer
                    </span>
                    <span className="px-2.5 py-0.5 rounded text-xs font-mono font-semibold bg-slate-800 text-slate-300 border border-slate-700">
                      B.Tech 2nd Year Student
                    </span>
                  </div>
                </div>
              </div>

              {/* Quick Details Badges */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-2 border-t border-slate-800/80 text-xs font-mono">
                
                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center gap-2">
                  <GraduationCap className="w-4 h-4 text-cyan-400 shrink-0" />
                  <div>
                    <div className="text-[10px] text-slate-400">Specialization</div>
                    <div className="font-bold text-white">AI / ML Engineering</div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center gap-2">
                  <Award className="w-4 h-4 text-amber-400 shrink-0" />
                  <div>
                    <div className="text-[10px] text-slate-400">Academic Year</div>
                    <div className="font-bold text-white">2nd Year B.Tech</div>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center gap-2 col-span-2 sm:col-span-1">
                  <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
                  <div>
                    <div className="text-[10px] text-slate-400">Application Built</div>
                    <div className="font-bold text-emerald-300">2026 Release</div>
                  </div>
                </div>

              </div>

              {/* Developer Biography */}
              <div className="flex flex-col gap-2 pt-2 border-t border-slate-800/80">
                <span className="text-xs font-bold text-slate-300 uppercase tracking-wider font-mono">
                  Engineering Overview & Vision
                </span>
                <p className="text-xs text-slate-300 leading-relaxed font-sans">
                  Tulasi Ram Kumar Kadajari is an AI/ML Engineer and 2nd year B.Tech student specializing in intelligent autonomous decision systems, graph pathfinding optimization algorithms, real-time heuristic engines, and high-performance Web application architectures.
                </p>
                <p className="text-xs text-slate-400 leading-relaxed font-sans">
                  Nexus WMS was conceptualized and built in 2026 to showcase how artificial intelligence and deterministic state machine logic can revolutionize warehouse fulfillment operations — eliminating bottlenecks, prioritizing high-value SLA orders, and executing zero-downtime pick path rerouting autonomously.
                </p>
              </div>

            </div>

          </div>
        )}

      </div>
    </div>
  );
};
