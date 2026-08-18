import React, { useState } from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { CustomerTier, Order } from '../../types/wms';
import { formatIST } from '../../utils/timeUtils';
import { 
  X, 
  Zap, 
  Flame, 
  Sparkles, 
  Layers, 
  ShieldAlert, 
  Plus, 
  Trash2, 
  Clock, 
  Building2 
} from 'lucide-react';
import { sanitizeInput } from '../../utils/sanitize';

interface VipOrderSurgeModalProps {
  onClose: () => void;
}

export const VipOrderSurgeModal: React.FC<VipOrderSurgeModalProps> = ({ onClose }) => {
  const { skus, executeVipPreemption } = useWMSStore();
  const [activeMode, setActiveMode] = useState<'preset' | 'custom'>('preset');

  // Custom Form state
  const [customerName, setCustomerName] = useState('Tesla Energy Grid');
  const [customerTier, setCustomerTier] = useState<CustomerTier>('VIP');
  const [slaMinutes, setSlaMinutes] = useState<number>(30);
  const [items, setItems] = useState<{ skuId: string; qty: number }[]>([
    { skuId: 'sku-1', qty: 10 },
    { skuId: 'sku-6', qty: 5 },
  ]);

  const presets = [
    {
      id: 'preset-spacex',
      name: 'SpaceX Defense Systems (Flash Surge)',
      tier: 'VIP' as CustomerTier,
      sla: 20,
      description: 'Quantum Chips (SKU-409) x10 & LiDAR Subsystems (SKU-991) x5',
      value: 7900,
      items: [
        { skuId: 'sku-1', qty: 10 },
        { skuId: 'sku-6', qty: 5 },
      ],
      badge: 'URGENT DEFENSE SLA',
    },
    {
      id: 'preset-tesla',
      name: 'Tesla Energy Grid (Mega Pack)',
      tier: 'Enterprise' as CustomerTier,
      sla: 30,
      description: 'Solid-State Battery Cells (SKU-302) x25 & High-Torque Servos (SKU-674) x15',
      value: 6900,
      items: [
        { skuId: 'sku-5', qty: 25 },
        { skuId: 'sku-4', qty: 15 },
      ],
      badge: 'HIGH-PRIORITY SURGE',
    },
    {
      id: 'preset-apple',
      name: 'Apple Silicon Fab (Express Restock)',
      tier: 'Express' as CustomerTier,
      sla: 45,
      description: 'Infrared Optics Assemblies (SKU-105) x20 & Titanium Grafts (SKU-812) x10',
      value: 15300,
      items: [
        { skuId: 'sku-3', qty: 20 },
        { skuId: 'sku-2', qty: 10 },
      ],
      badge: 'EXPRESS RESTOCK',
    },
  ];

  const handleLaunchPreset = (preset: typeof presets[0]) => {
    let totalValue = 0;
    const orderItems = preset.items.map((i) => {
      const sku = skus.find((s) => s.id === i.skuId);
      if (sku) totalValue += sku.unitCost * i.qty;
      return {
        skuId: i.skuId,
        quantityRequested: i.qty,
        quantityAllocated: 0,
      };
    });

    const awb1 = `AWB-${Math.floor(70000 + Math.random() * 20000)}-IN`;
    const vipOrder: Order = {
      id: `ord-vip-${Date.now()}`,
      orderNumber: `#VIP-FLASH-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: preset.name,
      customerTier: preset.tier,
      status: 'pending',
      items: orderItems,
      priorityScore: 99,
      createdAt: new Date().toISOString(),
      slaDeadline: new Date(Date.now() + preset.sla * 60 * 1000).toISOString(),
      totalValue,
      boxSize: 'Heavy Duty Large Box',
      carrier: 'SpaceX Cargo Direct',

      importOrigin: {
        country: 'USA',
        hubName: 'Austin Advanced Fab',
        portCode: 'USA-AUS-88',
        carrierLine: 'SpaceX Air Freight',
      },
      exportDestination: {
        recipientName: preset.name,
        address: 'Defense Complex, HAL Zone',
        state: 'Karnataka',
        district: 'Bengaluru',
        pincode: '560017',
      },
      transitRoute: ['Austin Fab (USA)', 'Mumbai Air Cargo Hub', 'Bengaluru Central DC'],
      waybillNumber: awb1,
      carrierDetails: {
        carrierName: 'SpaceX Cargo Direct',
        waybillNumber: awb1,
        flightDriverId: 'SX-8901-AIR',
        currentCheckpoint: 'Mumbai Air Customs Intake Facility',
        etaCountdownMinutes: preset.sla,
        transitStatus: 'In Flight',
      },
      trackingMilestones: [
        { stageId: 1, label: 'Order Placed & Booked', timestamp: formatIST(Date.now()), location: 'Austin Fab (USA)', completed: true, isCurrent: true },
        { stageId: 2, label: 'Cross-Border In-Transit', timestamp: 'Pending', location: 'SpaceX Air Freight', completed: false },
        { stageId: 3, label: 'Customs Cleared & Received at Hub', timestamp: 'Pending', location: 'Mumbai Customs', completed: false },
        { stageId: 4, label: 'Picked, QC & Dispatched', timestamp: 'Pending', location: 'Warehouse Picking Zone', completed: false },
        { stageId: 5, label: 'In Last-Mile Transit', timestamp: 'Pending', location: 'Bengaluru Route', completed: false },
        { stageId: 6, label: 'Delivered & Received', timestamp: 'Pending', location: preset.name, completed: false },
      ],
      orderIngestedAt: formatIST(Date.now()),
      expectedDeliveryAt: formatIST(Date.now() + preset.sla * 60 * 1000),
    };

    executeVipPreemption(vipOrder);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const sanitizedName = sanitizeInput(customerName);
    if (!sanitizedName || items.length === 0) return;

    let totalValue = 0;
    const orderItems = items.map((i) => {
      const sku = skus.find((s) => s.id === i.skuId);
      if (sku) totalValue += sku.unitCost * i.qty;
      return {
        skuId: i.skuId,
        quantityRequested: i.qty,
        quantityAllocated: 0,
      };
    });

    const awb2 = `AWB-${Math.floor(70000 + Math.random() * 20000)}-IN`;
    const customOrder: Order = {
      id: `ord-custom-vip-${Date.now()}`,
      orderNumber: `#SURGE-${Math.floor(2000 + Math.random() * 8000)}`,
      customerName: sanitizedName,
      customerTier,
      status: 'pending',
      items: orderItems,
      priorityScore: customerTier === 'VIP' ? 95 : customerTier === 'Enterprise' ? 85 : 60,
      createdAt: new Date().toISOString(),
      slaDeadline: new Date(Date.now() + slaMinutes * 60 * 1000).toISOString(),
      totalValue,
      boxSize: totalValue > 4000 ? 'Heavy Duty Large Box' : 'Medium Duty Box',
      carrier: customerTier === 'VIP' ? 'SpaceX Cargo Direct' : customerTier === 'Express' ? 'DHL Global Express' : 'FedEx Priority',

      importOrigin: {
        country: 'Germany',
        hubName: 'Frankfurt Precision Logistics',
        portCode: 'DE-FRA-404',
        carrierLine: 'Lufthansa Cargo Line',
      },
      exportDestination: {
        recipientName: customerName,
        address: 'Gachibowli Tech Park, Sector 2',
        state: 'Telangana',
        district: 'Hyderabad',
        pincode: '500032',
      },
      transitRoute: ['Frankfurt Hub (Germany)', 'Mumbai Customs Port', 'Hyderabad DC'],
      waybillNumber: awb2,
      carrierDetails: {
        carrierName: customerTier === 'VIP' ? 'SpaceX Cargo Direct' : customerTier === 'Express' ? 'DHL Global Express' : 'BlueDart Apex',
        waybillNumber: awb2,
        flightDriverId: `BD-${Math.floor(2000 + Math.random() * 8000)}`,
        currentCheckpoint: 'Mumbai Air Cargo Customs Port',
        etaCountdownMinutes: slaMinutes,
        transitStatus: 'On Schedule',
      },
      trackingMilestones: [
        { stageId: 1, label: 'Order Placed & Booked', timestamp: formatIST(Date.now()), location: 'Frankfurt Hub', completed: true, isCurrent: true },
        { stageId: 2, label: 'Cross-Border In-Transit', timestamp: 'Pending', location: 'Lufthansa Cargo', completed: false },
        { stageId: 3, label: 'Customs Cleared & Received at Hub', timestamp: 'Pending', location: 'Mumbai Customs', completed: false },
        { stageId: 4, label: 'Picked, QC & Dispatched', timestamp: 'Pending', location: 'Central Warehouse Dock', completed: false },
        { stageId: 5, label: 'In Last-Mile Transit', timestamp: 'Pending', location: 'Telangana Express Route', completed: false },
        { stageId: 6, label: 'Delivered & Received', timestamp: 'Pending', location: customerName, completed: false },
      ],
      orderIngestedAt: formatIST(Date.now()),
      expectedDeliveryAt: formatIST(Date.now() + slaMinutes * 60 * 1000),
    };

    executeVipPreemption(customOrder);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="relative w-full max-w-xl bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-5 animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-gradient-to-tr from-amber-500 to-orange-500 text-slate-950 shadow-md shadow-amber-500/20 font-black">
              <Zap className="w-5 h-5 fill-slate-950" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                VIP Order Surge & Preemption Modal
              </h3>
              <p className="text-xs text-slate-400 font-mono">
                Inject High-Priority SLA Orders • Triggers Autonomous De-allocation & Supplier PO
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

        {/* Mode Selector Tabs */}
        <div className="grid grid-cols-2 p-1 bg-slate-950 rounded-xl border border-slate-800 text-xs font-semibold">
          <button
            type="button"
            onClick={() => setActiveMode('preset')}
            className={`py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeMode === 'preset'
                ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            <span>Quick Scenario Presets</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveMode('custom')}
            className={`py-2.5 rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeMode === 'custom'
                ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Building2 className="w-4 h-4" />
            <span>Custom Order Builder</span>
          </button>
        </div>

        {/* Mode 1: Quick Scenario Presets */}
        {activeMode === 'preset' && (
          <div className="flex flex-col gap-3">
            <p className="text-xs font-semibold text-slate-400">
              Select 1-Click High-Value Priority Order Preset:
            </p>

            <div className="flex flex-col gap-3 max-h-[360px] overflow-y-auto pr-1">
              {presets.map((preset) => (
                <div
                  key={preset.id}
                  className="group p-4 rounded-xl bg-slate-950/70 hover:bg-slate-900 border border-amber-500/30 hover:border-amber-400 transition-all flex flex-col gap-2.5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-300 font-mono flex items-center gap-1.5">
                      <Zap className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      {preset.name}
                    </span>
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                      {preset.badge}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 font-medium">
                    {preset.description}
                  </p>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-xs font-mono">
                    <span className="text-slate-400 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-cyan-400" />
                      Target SLA: {preset.sla} mins
                    </span>
                    <span className="text-emerald-400 font-bold">${preset.value.toLocaleString()}</span>
                  </div>

                  <button
                    onClick={() => handleLaunchPreset(preset)}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                  >
                    <Flame className="w-4 h-4 fill-slate-950" />
                    <span>Inject VIP Order & Run Preemption</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mode 2: Custom Order Builder Form */}
        {activeMode === 'custom' && (
          <form onSubmit={handleCustomSubmit} className="flex flex-col gap-4">
            
            {/* Customer Name */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="vipCustomerName" className="text-xs font-semibold text-slate-300">Customer Name / Organization</label>
              <input
                id="vipCustomerName"
                type="text"
                required
                aria-required="true"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Customer Tier */}
            <div className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-slate-300">Customer Priority Tier</label>
              <div className="grid grid-cols-4 gap-2">
                {(['Standard', 'Express', 'Enterprise', 'VIP'] as CustomerTier[]).map((tier) => (
                  <button
                    type="button"
                    role="button"
                    aria-label={`Priority tier ${tier}`}
                    key={tier}
                    onClick={() => setCustomerTier(tier)}
                    className={`py-2 rounded-xl text-xs font-bold font-mono transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none ${
                      customerTier === tier
                        ? 'bg-amber-500 text-slate-950 font-black shadow-md'
                        : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {tier}
                  </button>
                ))}
              </div>
            </div>

            {/* SLA Target Window */}
            <div className="flex flex-col gap-1.5">
              <label htmlFor="vipSlaMinutes" className="text-xs font-semibold text-slate-300">SLA Target Window (Minutes)</label>
              <select
                id="vipSlaMinutes"
                aria-required="true"
                value={slaMinutes}
                onChange={(e) => setSlaMinutes(Number(e.target.value))}
                className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none focus:border-amber-500"
              >
                <option value={15}>15 Minutes (Extreme SLA)</option>
                <option value={30}>30 Minutes (VIP SLA)</option>
                <option value={60}>1 Hour (Express SLA)</option>
                <option value={240}>4 Hours (Standard SLA)</option>
              </select>
            </div>

            {/* SKU Selector List */}
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-slate-300">Requested SKUs & Quantities</label>
                <button
                  type="button"
                  role="button"
                  aria-label="Add SKU line item"
                  onClick={() => setItems([...items, { skuId: skus[0]?.id || 'sku-1', qty: 5 }])}
                  className="text-xs text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1 focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add SKU
                </button>
              </div>

              <div className="flex flex-col gap-2 max-h-36 overflow-y-auto pr-1">
                {items.map((item, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <select
                      aria-label={`SKU item ${idx + 1}`}
                      value={item.skuId}
                      onChange={(e) => {
                        const newItems = [...items];
                        newItems[idx].skuId = e.target.value;
                        setItems(newItems);
                      }}
                      className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none focus:border-amber-500"
                    >
                      {skus.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.code} — {s.name} (${s.unitCost})
                        </option>
                      ))}
                    </select>

                    <label htmlFor={`vip-item-qty-${idx}`} className="sr-only">
                      Quantity for item {idx + 1}
                    </label>
                    <input
                      id={`vip-item-qty-${idx}`}
                      type="number"
                      min="1"
                      max="1000"
                      required
                      aria-required="true"
                      value={item.qty}
                      onChange={(e) => {
                        const newItems = [...items];
                        newItems[idx].qty = Math.max(1, Math.min(1000, Math.floor(Number(e.target.value)) || 1));
                        setItems(newItems);
                      }}
                      className="w-16 px-2.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white text-center focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none focus:border-amber-500"
                    />

                    {items.length > 1 && (
                      <button
                        type="button"
                        role="button"
                        aria-label={`Remove SKU item ${idx + 1}`}
                        onClick={() => setItems(items.filter((_, i) => i !== idx))}
                        className="p-2 text-red-400 hover:bg-slate-800 rounded-lg transition-colors focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <button
              type="submit"
              role="button"
              aria-label="Execute VIP Order and Preempt Standard Stock"
              className="mt-2 py-3 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-slate-950 font-black text-xs shadow-lg transition-all focus-visible:ring-2 focus-visible:ring-cyan-400 focus:outline-none"
            >
              Execute VIP Order & Preempt Standard Stock
            </button>

          </form>
        )}

      </div>
    </div>
  );
};
