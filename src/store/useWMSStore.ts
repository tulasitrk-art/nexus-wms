import { create } from 'zustand';
import { 
  SKU, 
  WarehouseBin, 
  Order, 
  Picker, 
  DecisionLog, 
  KPIStats, 
  PurchaseOrder, 
  POStage, 
  CalendarLogisticsEvent 
} from '../types/wms';
import { 
  INITIAL_SKUS, 
  INITIAL_BINS, 
  INITIAL_ORDERS, 
  INITIAL_PICKERS, 
  INITIAL_LOGS, 
  INITIAL_POS, 
  INITIAL_CALENDAR_EVENTS 
} from '../data/mockData';
import { 
  solveStockConflict, 
  handleDamagedBinException, 
  handleItemLevelDamage, 
  calculatePriorityScore 
} from '../engine/decisionEngine';
import { formatIST } from '../utils/timeUtils';
import confetti from 'canvas-confetti';

interface WMSState {
  skus: SKU[];
  bins: WarehouseBin[];
  orders: Order[];
  pickers: Picker[];
  logs: DecisionLog[];
  purchaseOrders: PurchaseOrder[];
  calendarEvents: CalendarLogisticsEvent[];
  selectedBinId: string | null;
  selectedOrderId: string | null;
  selectedTrackingOrderId: string | null;
  activeTab: 'command-center' | 'floor-map' | 'kanban' | 'inventory' | 'procurement' | 'tracking' | 'calendar';
  isChaosRunning: boolean;
  isVipModalOpen: boolean;

  // Actions
  setActiveTab: (tab: 'command-center' | 'floor-map' | 'kanban' | 'inventory' | 'procurement' | 'tracking' | 'calendar') => void;
  setSelectedBinId: (id: string | null) => void;
  setSelectedOrderId: (id: string | null) => void;
  setSelectedTrackingOrderId: (id: string | null) => void;
  setIsVipModalOpen: (open: boolean) => void;

  // Chaos Monkey & Order Injection Actions
  triggerVipFlashOrder: () => void;
  executeVipPreemption: (vipOrder: Order) => void;
  flagDamagedBin: (binId?: string) => void;
  triggerItemDamage: (binId: string, damagedQty: number, reason: string) => void;
  injectBulkSurge: () => void;
  resetToBaseline: () => void;

  // Procurement & Inbound 4-Step Pipeline Actions
  createPurchaseOrder: (skuId: string, quantity: number, targetBinId?: string) => void;
  advancePOStage: (poId: string) => void;
  scanPODockIntake: (poId: string) => void;
  confirmPOPutaway: (poId: string, targetBinId?: string) => void;

  // Milestone Advancement in Live Tracker
  advanceOrderMilestone: (orderId: string) => void;

  // Core Management Actions
  toggleBinQuarantine: (binId: string) => void;
  restockBin: (binId: string, amount: number) => void;
  moveOrderStage: (orderId: string, newStatus: Order['status']) => void;
  addDecisionLog: (log: Omit<DecisionLog, 'id' | 'timestamp'>) => void;
  createManualOrder: (
    customerName: string, 
    tier: Order['customerTier'], 
    items: { skuId: string; qty: number }[], 
    originCountry?: string, 
    destState?: Order['exportDestination']['state'],
    slaMinutes?: number
  ) => void;
  
  // KPI Getter
  getKPIStats: () => KPIStats;
}

export const useWMSStore = create<WMSState>((set, get) => ({
  skus: INITIAL_SKUS,
  bins: INITIAL_BINS,
  orders: INITIAL_ORDERS,
  pickers: INITIAL_PICKERS,
  logs: INITIAL_LOGS,
  purchaseOrders: INITIAL_POS,
  calendarEvents: INITIAL_CALENDAR_EVENTS,
  selectedBinId: null,
  selectedOrderId: null,
  selectedTrackingOrderId: null,
  activeTab: 'command-center',
  isChaosRunning: false,
  isVipModalOpen: false,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setSelectedBinId: (id) => set({ selectedBinId: id }),
  setSelectedOrderId: (id) => set({ selectedOrderId: id }),
  setSelectedTrackingOrderId: (id) => set({ selectedTrackingOrderId: id }),
  setIsVipModalOpen: (open) => set({ isVipModalOpen: open }),

  addDecisionLog: (logData) => {
    const newLog: DecisionLog = {
      ...logData,
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: formatIST(Date.now()),
      status: logData.status || 'Resolved Autonomously',
    };
    set((state) => ({ logs: [newLog, ...state.logs] }));
  },

  // 1. Interactive VIP Preemption Order Injection
  executeVipPreemption: (vipOrder) => {
    const { skus, bins, orders } = get();

    // Ensure consignment details exist
    if (!vipOrder.waybillNumber) {
      const awbNum = `AWB-${Math.floor(70000 + Math.random() * 20000)}-IN`;
      vipOrder.waybillNumber = awbNum;
      vipOrder.carrierDetails = {
        carrierName: 'SpaceX Cargo Direct',
        waybillNumber: awbNum,
        flightDriverId: `SX-${Math.floor(1000 + Math.random() * 9000)}-AIR`,
        currentCheckpoint: 'Mumbai Air Customs International Dock',
        etaCountdownMinutes: 15,
        transitStatus: 'In Flight',
      };
      vipOrder.orderIngestedAt = formatIST(Date.now());
      vipOrder.expectedDeliveryAt = formatIST(Date.now() + 1800 * 1000);
      vipOrder.importOrigin = {
        country: 'USA',
        hubName: 'Austin Advanced Fab',
        portCode: 'USA-AUS-88',
        carrierLine: 'SpaceX Air Freight',
      };
      vipOrder.exportDestination = {
        recipientName: vipOrder.customerName,
        address: 'Aerospace Defense Park, Sector 4',
        state: 'Telangana',
        district: 'Hyderabad',
        pincode: '500081',
      };
      vipOrder.transitRoute = ['Austin Fab (USA)', 'Mumbai Air Hub', 'Hyderabad Regional Branch (Telangana)'];
      vipOrder.trackingMilestones = [
        { stageId: 1, label: 'Order Placed & Booked', timestamp: formatIST(Date.now()), location: 'Austin Fab (USA)', completed: true },
        { stageId: 2, label: 'Cross-Border In-Transit', timestamp: formatIST(Date.now()), location: 'Transatlantic Flight', completed: true, isCurrent: true },
        { stageId: 3, label: 'Customs Cleared & Received at Hub', timestamp: 'Pending', location: 'Mumbai Customs', completed: false },
        { stageId: 4, label: 'Picked, QC & Dispatched', timestamp: 'Pending', location: 'Central Warehouse Dock', completed: false },
        { stageId: 5, label: 'In Last-Mile Transit', timestamp: 'Pending', location: 'Hyderabad Route', completed: false },
        { stageId: 6, label: 'Delivered & Received', timestamp: 'Pending', location: vipOrder.customerName, completed: false },
      ];
    }

    const result = solveStockConflict(vipOrder, orders, skus, bins);

    set((state) => ({
      orders: result.updatedOrders,
      skus: result.updatedSKUs,
      bins: result.updatedBins,
      purchaseOrders: [...result.newPurchaseOrders, ...state.purchaseOrders],
      logs: [...result.logs, ...state.logs],
      selectedOrderId: vipOrder.id,
      isVipModalOpen: false,
    }));

    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
    });
  },

  triggerVipFlashOrder: () => {
    const awb = `AWB-${Math.floor(70000 + Math.random() * 20000)}-IN`;
    const newVipOrder: Order = {
      id: `ord-flash-${Date.now()}`,
      orderNumber: `#VIP-FLASH-${Math.floor(1000 + Math.random() * 9000)}`,
      customerName: 'SpaceX Defense Systems (URGENT)',
      customerTier: 'VIP',
      status: 'pending',
      items: [
        { skuId: 'sku-1', quantityRequested: 10, quantityAllocated: 0 },
        { skuId: 'sku-6', quantityRequested: 5, quantityAllocated: 0 },
      ],
      priorityScore: 99,
      createdAt: new Date().toISOString(),
      slaDeadline: new Date(Date.now() + 1800 * 1000).toISOString(),
      totalValue: 7900,
      boxSize: 'Heavy Duty Large Box',
      carrier: 'SpaceX Cargo Direct',

      importOrigin: {
        country: 'USA',
        hubName: 'Austin Advanced Fab',
        portCode: 'USA-AUS-88',
        carrierLine: 'SpaceX Air Freight',
      },
      exportDestination: {
        recipientName: 'SpaceX Defense Systems',
        address: 'HAL Aerospace Complex, Vimanapura',
        state: 'Karnataka',
        district: 'Bengaluru',
        pincode: '560017',
      },
      transitRoute: ['Austin Fab (USA)', 'Mumbai Air Cargo Hub', 'Bengaluru Central DC'],
      waybillNumber: awb,
      carrierDetails: {
        carrierName: 'SpaceX Cargo Direct',
        waybillNumber: awb,
        flightDriverId: 'SX-9901-EXPRESS',
        currentCheckpoint: 'Mumbai Customs Clearance Facility',
        etaCountdownMinutes: 15,
        transitStatus: 'In Flight',
      },
      trackingMilestones: [
        { stageId: 1, label: 'Order Placed & Booked', timestamp: formatIST(Date.now() - 1800 * 1000), location: 'Austin Fab (USA)', completed: true },
        { stageId: 2, label: 'Cross-Border In-Transit', timestamp: formatIST(Date.now() - 900 * 1000), location: 'Transatlantic Flight SX-9901', completed: true, isCurrent: true },
        { stageId: 3, label: 'Customs Cleared & Received at Hub', timestamp: 'Pending Customs', location: 'Mumbai Air Customs', completed: false },
        { stageId: 4, label: 'Picked, QC & Dispatched', timestamp: 'Pending Pick Wave', location: 'Central Warehouse Dock', completed: false },
        { stageId: 5, label: 'In Last-Mile Transit', timestamp: 'Pending', location: 'HAL Vimanapura Express Route', completed: false },
        { stageId: 6, label: 'Delivered & Received', timestamp: 'Target < 15 mins', location: 'HAL Defense Complex', completed: false },
      ],
      orderIngestedAt: formatIST(Date.now() - 1800 * 1000),
      expectedDeliveryAt: formatIST(Date.now() + 1800 * 1000),
    };

    get().executeVipPreemption(newVipOrder);
  },

  // Item-Level Damage (Unit Decrement)
  triggerItemDamage: (binId, damagedQty, reason) => {
    const { bins, skus } = get();
    const result = handleItemLevelDamage(binId, damagedQty, reason, bins, skus);

    set((state) => ({
      bins: result.updatedBins,
      skus: result.updatedSKUs,
      logs: [...result.logs, ...state.logs],
      selectedBinId: binId,
    }));
  },

  // Bin-Level Contamination (Quarantine)
  flagDamagedBin: (targetBinId) => {
    const { bins, orders, skus } = get();
    const binId = targetBinId || 'BIN-A1-03';

    const result = handleDamagedBinException(binId, bins, orders, skus);

    set((state) => ({
      bins: result.updatedBins,
      orders: result.updatedOrders,
      logs: [...result.logs, ...state.logs],
      selectedBinId: binId,
    }));
  },

  // Bulk Surge Inject 25 Concurrent Orders
  injectBulkSurge: () => {
    const { skus, orders } = get();
    const newOrders: Order[] = [];
    const newLogs: DecisionLog[] = [];

    const customerNames = [
      'Tesla Gigafactory', 'Apple Silicon Fab', 'Boeing Aerospace',
      'Pfizer Logistics', 'Amazon Prime VIP', 'Raytheon Tech',
      'Boston Dynamics', 'Lockheed Martin', 'NVIDIA Research'
    ];

    const states: Order['exportDestination']['state'][] = [
      'Maharashtra', 'Telangana', 'Karnataka', 'Tamil Nadu', 'Delhi NCR', 'Gujarat'
    ];

    const tiers: Order['customerTier'][] = ['VIP', 'Express', 'Standard', 'Enterprise', 'Standard'];

    for (let i = 0; i < 25; i++) {
      const tier = tiers[Math.floor(Math.random() * tiers.length)];
      const sku1 = skus[Math.floor(Math.random() * skus.length)];
      const sku2 = skus[Math.floor(Math.random() * skus.length)];
      const destState = states[i % states.length];
      const awb = `AWB-${Math.floor(80000 + Math.random() * 10000)}-IN`;

      const orderNum = `#SURGE-${1000 + i}`;
      const order: Order = {
        id: `ord-surge-${i}-${Date.now()}`,
        orderNumber: orderNum,
        customerName: customerNames[i % customerNames.length],
        customerTier: tier,
        status: 'pending',
        items: [
          { skuId: sku1.id, quantityRequested: Math.floor(1 + Math.random() * 4), quantityAllocated: 0 },
          { skuId: sku2.id, quantityRequested: Math.floor(1 + Math.random() * 3), quantityAllocated: 0 },
        ],
        priorityScore: 0,
        createdAt: new Date().toISOString(),
        slaDeadline: new Date(Date.now() + (1800 + Math.random() * 7200) * 1000).toISOString(),
        totalValue: Math.floor(500 + Math.random() * 4500),

        importOrigin: {
          country: 'Germany',
          hubName: 'Frankfurt Precision Logistics',
          portCode: 'DE-FRA-404',
          carrierLine: 'Lufthansa Cargo Line',
        },
        exportDestination: {
          recipientName: customerNames[i % customerNames.length],
          address: `Phase 3 Industrial Park, ${destState}`,
          state: destState,
          district: 'Central District',
          pincode: `${400000 + i * 12}`,
        },
        transitRoute: ['Frankfurt Hub (Germany)', 'Mumbai Port Customs', `${destState} Logistics Park`],
        waybillNumber: awb,
        carrierDetails: {
          carrierName: 'BlueDart Apex',
          waybillNumber: awb,
          flightDriverId: `BD-${Math.floor(2000 + Math.random() * 8000)}`,
          currentCheckpoint: 'Mumbai Air Cargo Customs Port',
          etaCountdownMinutes: 45,
          transitStatus: 'On Schedule',
        },
        trackingMilestones: [
          { stageId: 1, label: 'Order Placed & Booked', timestamp: formatIST(Date.now()), location: 'Frankfurt Cargo Hub', completed: true, isCurrent: true },
          { stageId: 2, label: 'Cross-Border In-Transit', timestamp: 'Pending', location: 'Lufthansa Freight', completed: false },
          { stageId: 3, label: 'Customs Cleared & Received at Hub', timestamp: 'Pending', location: 'Mumbai Customs', completed: false },
          { stageId: 4, label: 'Picked, QC & Dispatched', timestamp: 'Pending', location: 'Central Warehouse Dock', completed: false },
          { stageId: 5, label: 'In Last-Mile Transit', timestamp: 'Pending', location: `${destState} Route`, completed: false },
          { stageId: 6, label: 'Delivered & Received', timestamp: 'Pending', location: customerNames[i % customerNames.length], completed: false },
        ],
        orderIngestedAt: formatIST(Date.now()),
        expectedDeliveryAt: formatIST(Date.now() + 3600 * 1000 * 4),
      };

      order.priorityScore = calculatePriorityScore(order);
      newOrders.push(order);
    }

    newLogs.push({
      id: `log-surge-${Date.now()}`,
      timestamp: formatIST(Date.now()),
      type: 'surge',
      message: `📦 Bulk Order Surge Injected: 25 Concurrent Orders Added [IST]`,
      detail: `High-density volume surge detected. Consignments assigned waybills AWB-80000-IN to AWB-90000-IN.`,
      severity: 'warning',
      status: 'Resolved Autonomously',
    });

    set((state) => ({
      orders: [...newOrders, ...state.orders],
      logs: [...newLogs, ...state.logs],
      activeTab: 'kanban',
    }));
  },

  // Milestone Advancement in Live Consignment Tracker
  advanceOrderMilestone: (orderId) => {
    set((state) => {
      const updatedOrders = state.orders.map((order) => {
        if (order.id !== orderId) return order;

        const milestones = [...order.trackingMilestones];
        const currentIdx = milestones.findIndex((m) => m.isCurrent || !m.completed);
        if (currentIdx === -1 || currentIdx >= milestones.length - 1) return order;

        milestones[currentIdx] = { ...milestones[currentIdx], completed: true, isCurrent: false, timestamp: formatIST(Date.now()) };
        const nextIdx = currentIdx + 1;
        milestones[nextIdx] = { ...milestones[nextIdx], isCurrent: true, completed: nextIdx === milestones.length - 1, timestamp: formatIST(Date.now()) };

        let updatedStatus = order.status;
        let deliveredTime = order.deliveredAt;
        let dispatchedTime = order.dispatchedAt;

        if (nextIdx === 3) updatedStatus = 'qc';
        if (nextIdx === 4) {
          updatedStatus = 'dispatched';
          dispatchedTime = formatIST(Date.now());
        }
        if (nextIdx === 5) {
          updatedStatus = 'dispatched';
          deliveredTime = formatIST(Date.now());
          confetti({ particleCount: 80, spread: 80, origin: { y: 0.6 } });
        }

        return {
          ...order,
          status: updatedStatus,
          dispatchedAt: dispatchedTime,
          deliveredAt: deliveredTime,
          trackingMilestones: milestones,
          carrierDetails: {
            ...order.carrierDetails,
            currentCheckpoint: milestones[nextIdx].location,
            transitStatus: (nextIdx === 5 ? 'Delivered' : 'On Schedule') as Order['carrierDetails']['transitStatus'],
            etaCountdownMinutes: nextIdx === 5 ? 0 : Math.max(10, order.carrierDetails.etaCountdownMinutes - 15),
          },
        };
      });

      return { orders: updatedOrders };
    });

    const order = get().orders.find((o) => o.id === orderId);
    if (order) {
      get().addDecisionLog({
        type: 'transit',
        message: `📍 Milestone Advanced for Waybill ${order.waybillNumber} [IST]`,
        detail: `Consignment checkpoint updated in live telemetry stream for ${order.customerName}.`,
        severity: 'info',
        status: 'Resolved Autonomously',
        affectedOrderId: orderId,
      });
    }
  },

  // 4-Step Inbound Procurement Lifecycle Actions
  createPurchaseOrder: (skuId, quantity, targetBinId) => {
    const { skus, bins } = get();
    const sku = skus.find((s) => s.id === skuId);
    if (!sku) return;

    const poNum = `PO-${Math.floor(9000 + Math.random() * 900)}`;
    const bin = targetBinId
      ? bins.find((b) => b.id === targetBinId)
      : bins.find((b) => b.skuId === skuId);

    const newPO: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: poNum,
      skuId,
      quantity,
      supplierName: `${sku.category} Logistics`,
      stage: 'po_generated',
      createdAt: new Date().toISOString(),
      leadTimeDays: sku.leadTimeDays,
      targetBinId: bin ? bin.id : 'BIN-A1-01',
      dockScanned: false,
      putawayConfirmed: false,
      trackingBarcode: `BAR-${poNum}-${sku.code}`,
    };

    set((state) => ({
      purchaseOrders: [newPO, ...state.purchaseOrders],
    }));

    get().addDecisionLog({
      type: 'inbound',
      message: `📦 Purchase Order ${poNum} Generated (Stage 1/4) [IST]`,
      detail: `Generated PO for ${quantity} units of ${sku.code} (${sku.name}). Target Bin: ${newPO.targetBinId}. Est Lead Time: ${sku.leadTimeDays} days.`,
      severity: 'info',
      status: 'Resolved Autonomously',
      affectedSkuId: skuId,
      affectedPoId: newPO.id,
    });
  },

  advancePOStage: (poId) => {
    const { purchaseOrders } = get();
    const po = purchaseOrders.find((p) => p.id === poId);
    if (!po) return;

    let nextStage: POStage = po.stage;
    if (po.stage === 'po_generated') nextStage = 'in_transit';
    else if (po.stage === 'in_transit') nextStage = 'dock_receiving';
    else if (po.stage === 'dock_receiving') nextStage = 'putaway_scan';

    set((state) => ({
      purchaseOrders: state.purchaseOrders.map((p) =>
        p.id === poId ? { ...p, stage: nextStage } : p
      ),
    }));

    get().addDecisionLog({
      type: 'inbound',
      message: `🚚 PO ${po.poNumber} Advanced to Stage: ${nextStage.toUpperCase().replace('_', ' ')} [IST]`,
      detail: `Inbound procurement shipment moved to ${nextStage} status in receiving dock pipeline.`,
      severity: 'info',
      status: 'Resolved Autonomously',
      affectedPoId: poId,
    });
  },

  scanPODockIntake: (poId) => {
    set((state) => ({
      purchaseOrders: state.purchaseOrders.map((p) =>
        p.id === poId ? { ...p, stage: 'dock_receiving', dockScanned: true } : p
      ),
    }));

    const po = get().purchaseOrders.find((p) => p.id === poId);
    if (po) {
      get().addDecisionLog({
        type: 'inbound',
        message: `📲 Dock Intake Barcode Scanned for PO ${po.poNumber} [IST]`,
        detail: `Pallet intake verified at warehouse receiving dock (Barcode: ${po.trackingBarcode}). Ready for putaway to ${po.targetBinId}.`,
        severity: 'success',
        status: 'Resolved Autonomously',
        affectedPoId: poId,
      });
    }
  },

  confirmPOPutaway: (poId, customBinId) => {
    const { purchaseOrders, bins } = get();
    const po = purchaseOrders.find((p) => p.id === poId);
    if (!po) return;

    const destBinId = customBinId || po.targetBinId;
    const destBin = bins.find((b) => b.id === destBinId);
    if (!destBin) return;

    set((state) => {
      const updatedBins = state.bins.map((b) => {
        if (b.id === destBinId) {
          const newQty = Math.min(b.maxCapacity, b.quantity + po.quantity);
          return {
            ...b,
            quantity: newQty,
            status: newQty > 10 ? ('optimal' as const) : ('low' as const),
            inboundDate: new Date().toISOString(),
          };
        }
        return b;
      });

      const updatedSkus = state.skus.map((s) =>
        s.id === po.skuId
          ? { ...s, availableStock: s.availableStock + po.quantity }
          : s
      );

      const updatedPOs = state.purchaseOrders.map((p) =>
        p.id === poId
          ? { ...p, stage: 'putaway_scan' as POStage, putawayConfirmed: true }
          : p
      );

      return { bins: updatedBins, skus: updatedSkus, purchaseOrders: updatedPOs };
    });

    get().addDecisionLog({
      type: 'inbound',
      message: `✅ Putaway Confirmed for PO ${po.poNumber} -> Bin ${destBinId} [IST]`,
      detail: `Added +${po.quantity} units to bin stock. Inventory now AVAILABLE FOR PICKING.`,
      severity: 'success',
      status: 'Resolved Autonomously',
      affectedPoId: poId,
      affectedBinId: destBinId,
      affectedSkuId: po.skuId,
    });
  },

  resetToBaseline: () => {
    set({
      skus: INITIAL_SKUS,
      bins: INITIAL_BINS,
      orders: INITIAL_ORDERS,
      pickers: INITIAL_PICKERS,
      logs: INITIAL_LOGS,
      purchaseOrders: INITIAL_POS,
      calendarEvents: INITIAL_CALENDAR_EVENTS,
      selectedBinId: null,
      selectedOrderId: null,
      selectedTrackingOrderId: null,
      isVipModalOpen: false,
    });

    get().addDecisionLog({
      type: 'system',
      message: '🔄 System Reset to Baseline Production-Grade State [IST]',
      detail: 'Restored 20 Warehouse Bins, 6 SKUs, baseline orders, waybills, and decision audit stream.',
      severity: 'info',
      status: 'Resolved Autonomously',
    });
  },

  toggleBinQuarantine: (binId) => {
    const { bins } = get();
    const targetBin = bins.find((b) => b.id === binId);
    if (!targetBin) return;

    if (targetBin.status === 'quarantined') {
      set((state) => ({
        bins: state.bins.map((b) => (b.id === binId ? { ...b, status: b.quantity > 0 ? 'optimal' : 'depleted' } : b)),
      }));
      get().addDecisionLog({
        type: 'qc_exception',
        message: `✅ Quarantine Lifted for Bin ${binId} [IST]`,
        detail: `Lot inspected and verified clear. Stock available for active pick waves.`,
        severity: 'success',
        status: 'Resolved Autonomously',
        affectedBinId: binId,
      });
    } else {
      get().flagDamagedBin(binId);
    }
  },

  restockBin: (binId, amount) => {
    set((state) => {
      const updatedBins = state.bins.map((b) => {
        if (b.id === binId) {
          const newQty = Math.min(b.maxCapacity, b.quantity + amount);
          return {
            ...b,
            quantity: newQty,
            status: newQty > 10 ? ('optimal' as const) : ('low' as const),
          };
        }
        return b;
      });

      const bin = state.bins.find((b) => b.id === binId);
      let updatedSkus = state.skus;
      if (bin) {
        updatedSkus = state.skus.map((s) => (s.id === bin.skuId ? { ...s, availableStock: s.availableStock + amount } : s));
      }

      return { bins: updatedBins, skus: updatedSkus };
    });

    get().addDecisionLog({
      type: 'reorder',
      message: `📥 Restock Completed for Bin ${binId} [IST]`,
      detail: `Added +${amount} units to bin inventory.`,
      severity: 'success',
      status: 'Resolved Autonomously',
      affectedBinId: binId,
    });
  },

  moveOrderStage: (orderId, newStatus) => {
    set((state) => {
      const updatedOrders = state.orders.map((o) => {
        if (o.id === orderId) {
          const updated = { ...o, status: newStatus };
          if (newStatus === 'picking') {
            updated.pickingProgress = 20;
            updated.assignedPickerId = 'picker-1';
          }
          if (newStatus === 'qc') {
            updated.pickingProgress = 100;
            updated.qcCheckPassed = true;
          }
          if (newStatus === 'dispatched') {
            updated.dispatchedAt = formatIST(Date.now());
            confetti({ particleCount: 60, spread: 70, origin: { y: 0.7 } });
          }
          return updated;
        }
        return o;
      });
      return { orders: updatedOrders };
    });

    const order = get().orders.find((o) => o.id === orderId);
    if (order) {
      get().addDecisionLog({
        type: 'allocation',
        message: `🚚 Order ${order.orderNumber} Status -> ${newStatus.toUpperCase()} [IST]`,
        detail: `Order moved to ${newStatus} phase in fulfillment pipeline. Waybill: ${order.waybillNumber}.`,
        severity: newStatus === 'dispatched' ? 'success' : 'info',
        status: 'Resolved Autonomously',
        affectedOrderId: orderId,
      });
    }
  },

  createManualOrder: (
    customerName, 
    tier, 
    items, 
    originCountry = 'Japan',
    destState = 'Telangana',
    slaMinutes = 120
  ) => {
    const { skus } = get();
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

    const awb = `AWB-${Math.floor(70000 + Math.random() * 20000)}-IN`;

    const newOrder: Order = {
      id: `ord-man-${Date.now()}`,
      orderNumber: `#NEX-${Math.floor(2000 + Math.random() * 8000)}`,
      customerName,
      customerTier: tier,
      status: 'pending',
      items: orderItems,
      priorityScore: 0,
      createdAt: new Date().toISOString(),
      slaDeadline: new Date(Date.now() + slaMinutes * 60 * 1000).toISOString(),
      totalValue,
      boxSize: totalValue > 3000 ? 'Heavy Duty Large Box' : 'Medium Duty Box',
      carrier: tier === 'VIP' ? 'SpaceX Cargo Direct' : tier === 'Express' ? 'DHL Global Express' : 'BlueDart Apex',

      importOrigin: {
        country: originCountry,
        hubName: `${originCountry} Logistics Hub`,
        portCode: `${originCountry.substring(0, 3).toUpperCase()}-PORT-01`,
        carrierLine: 'Global Express Air Lines',
      },
      exportDestination: {
        recipientName: customerName,
        address: `Tech Zone, Sector 5`,
        state: destState,
        district: 'Central District',
        pincode: '500001',
      },
      transitRoute: [`${originCountry} Hub`, 'Mumbai Port Customs', `${destState} Branch`],
      waybillNumber: awb,
      carrierDetails: {
        carrierName: tier === 'VIP' ? 'SpaceX Cargo Direct' : tier === 'Express' ? 'DHL Global Express' : 'BlueDart Apex',
        waybillNumber: awb,
        flightDriverId: `BD-${Math.floor(1000 + Math.random() * 9000)}`,
        currentCheckpoint: 'Mumbai Air Customs Intake Bay',
        etaCountdownMinutes: 60,
        transitStatus: 'On Schedule',
      },
      trackingMilestones: [
        { stageId: 1, label: 'Order Placed & Booked', timestamp: formatIST(Date.now()), location: `${originCountry} Hub`, completed: true, isCurrent: true },
        { stageId: 2, label: 'Cross-Border In-Transit', timestamp: 'Pending', location: 'International Flight', completed: false },
        { stageId: 3, label: 'Customs Cleared & Received at Hub', timestamp: 'Pending', location: 'Mumbai Customs', completed: false },
        { stageId: 4, label: 'Picked, QC & Dispatched', timestamp: 'Pending', location: 'Central Warehouse Dock', completed: false },
        { stageId: 5, label: 'In Last-Mile Transit', timestamp: 'Pending', location: `${destState} Route`, completed: false },
        { stageId: 6, label: 'Delivered & Received', timestamp: 'Pending', location: customerName, completed: false },
      ],
      orderIngestedAt: formatIST(Date.now()),
      expectedDeliveryAt: formatIST(Date.now() + slaMinutes * 60 * 1000),
    };

    newOrder.priorityScore = calculatePriorityScore(newOrder);

    if (tier === 'VIP' || tier === 'Enterprise') {
      get().executeVipPreemption(newOrder);
    } else {
      set((state) => ({
        orders: [newOrder, ...state.orders],
      }));

      get().addDecisionLog({
        type: 'allocation',
        message: `📝 New Manual Order Ingested: ${newOrder.orderNumber} [IST]`,
        detail: `Customer: ${customerName} | Tier: ${tier} | Waybill: ${awb} | Dest: ${destState}`,
        severity: 'info',
        status: 'Resolved Autonomously',
        affectedOrderId: newOrder.id,
      });
    }
  },

  getKPIStats: () => {
    const { orders, bins, purchaseOrders } = get();
    const activeOrders = orders.filter((o) => o.status !== 'dispatched').length;
    const dispatchedCount = orders.filter((o) => o.status === 'dispatched').length;
    const totalOrders = orders.length || 1;
    
    // SLA Fulfillment Rate (%)
    const now = Date.now();
    const fulfilledOnTime = orders.filter((o) => {
      if (o.status === 'dispatched') return true;
      return new Date(o.slaDeadline).getTime() > now;
    }).length;
    const fulfillmentRate = Math.min(100, Math.round((fulfilledOnTime / totalOrders) * 100));

    const quarantinedBinsCount = bins.filter((b) => b.status === 'quarantined').length;
    const backorderedOrdersCount = orders.filter((o) => o.status === 'backordered').length;
    const pickingOrdersCount = orders.filter((o) => o.status === 'picking').length;
    const qcOrdersCount = orders.filter((o) => o.status === 'qc').length;
    const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;

    // Bottleneck Stage Identification
    let bottleneckStage: KPIStats['bottleneckStage'] = 'Optimal Flow';
    let highestQueue = 0;

    if (pickingOrdersCount >= highestQueue && pickingOrdersCount > 1) {
      highestQueue = pickingOrdersCount;
      bottleneckStage = 'Picking';
    }
    if (qcOrdersCount >= highestQueue && qcOrdersCount > 1) {
      highestQueue = qcOrdersCount;
      bottleneckStage = 'QC / Packing';
    }
    if (pendingOrdersCount >= highestQueue && pendingOrdersCount > 3) {
      highestQueue = pendingOrdersCount;
      bottleneckStage = 'Loading Dock';
    }

    const activeWorkerCapacity = 3;
    const waitingCount = pendingOrdersCount + backorderedOrdersCount + pickingOrdersCount + qcOrdersCount;
    const bottleneckIndex = Math.min(100, Math.round((waitingCount / activeWorkerCapacity) * 18 + quarantinedBinsCount * 10));

    const inTransitConsignmentCount = orders.filter(
      (o) => o.status !== 'dispatched' && o.carrierDetails?.transitStatus !== 'Delivered'
    ).length;

    return {
      activeOrders,
      fulfillmentRate,
      avgPickTimeSeconds: 142,
      bottleneckIndex,
      bottleneckStage,
      criticalAlertsCount: quarantinedBinsCount + backorderedOrdersCount,
      totalVolumeDispatchedToday: dispatchedCount * 14,
      inboundPOCount: purchaseOrders.filter((p) => p.stage !== 'putaway_scan').length,
      inTransitConsignmentCount,
    };
  },
}));
