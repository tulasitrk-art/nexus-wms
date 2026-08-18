export type CustomerTier = 'VIP' | 'Express' | 'Standard' | 'Enterprise';

export type OrderStatus = 'pending' | 'allocated' | 'picking' | 'qc' | 'dispatched' | 'backordered';

export type BinStatus = 'optimal' | 'low' | 'depleted' | 'quarantined';

export type LogSeverity = 'info' | 'warning' | 'critical' | 'success';

export type LogType = 
  | 'allocation' 
  | 'preemption' 
  | 'reroute' 
  | 'reorder' 
  | 'qc_exception' 
  | 'surge' 
  | 'system'
  | 'inbound'
  | 'customs'
  | 'transit';

export type POStage = 'po_generated' | 'in_transit' | 'dock_receiving' | 'putaway_scan';

export interface ImportOrigin {
  country: string;
  hubName: string;
  portCode: string;
  carrierLine: string;
}

export interface ExportDestination {
  recipientName: string;
  address: string;
  state: 'Maharashtra' | 'Telangana' | 'Karnataka' | 'Tamil Nadu' | 'Andhra Pradesh' | 'Delhi NCR' | 'Gujarat' | 'West Bengal';
  district: string;
  pincode: string;
}

export interface TrackingMilestone {
  stageId: 1 | 2 | 3 | 4 | 5 | 6;
  label: string;
  timestamp: string; // IST Formatted
  location: string;
  completed: boolean;
  isCurrent?: boolean;
}

export interface CarrierTelemetry {
  carrierName: string;
  waybillNumber: string; // e.g. AWB-98214-IN
  flightDriverId: string;
  currentCheckpoint: string;
  etaCountdownMinutes: number;
  transitStatus: 'On Schedule' | 'Customs Inspection' | 'In Flight' | 'Out for Delivery' | 'Delivered' | 'Delayed';
}

export interface SKU {
  id: string;
  code: string;
  name: string;
  category: string;
  unitCost: number;
  availableStock: number;
  allocatedStock: number;
  safetyBuffer: number;
  leadTimeDays: number;
  dailyBurnRate: number;
  reorderPoint: number;
  suggestedReorderQty: number;
  lastReorderedAt?: string;
  imageUrl?: string;
}

export interface BinDamageRecord {
  id: string;
  timestamp: string;
  quantity: number;
  reason: string;
  reporter: string;
}

export interface WarehouseBin {
  id: string;
  aisle: 'A' | 'B' | 'C' | 'D';
  shelf: 1 | 2 | 3 | 4 | 5;
  gridX: number;
  gridY: number;
  skuId: string;
  quantity: number;
  maxCapacity: number;
  status: BinStatus;
  lotNumber: string;
  expiryDate: string;
  inboundDate: string;
  damagedQuantity: number;
  damageHistory?: BinDamageRecord[];
}

export interface OrderLineItem {
  skuId: string;
  quantityRequested: number;
  quantityAllocated: number;
  allocatedBinId?: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerTier: CustomerTier;
  status: OrderStatus;
  items: OrderLineItem[];
  priorityScore: number;
  createdAt: string;
  slaDeadline: string; // ISO string
  totalValue: number;
  assignedPickerId?: string;
  pickingProgress?: number; // 0 to 100
  qcCheckPassed?: boolean;
  qcScanned?: boolean;
  qcNotes?: string;
  boxSize?: 'Small Standard Box' | 'Medium Duty Box' | 'Heavy Duty Large Box' | 'Pallet Container';
  carrier?: 'BlueDart Apex' | 'DHL Global Express' | 'Delhivery Freight' | 'SpaceX Cargo Direct' | 'FedEx Priority' | 'UPS Next Day';
  trackingNumber?: string;
  backorderReason?: string;
  associatedPoNumber?: string;

  // Global Multi-Branch Consignment Metadata
  importOrigin: ImportOrigin;
  exportDestination: ExportDestination;
  transitRoute: string[];
  waybillNumber: string;
  carrierDetails: CarrierTelemetry;
  trackingMilestones: TrackingMilestone[];

  // 3-Point IST Lifecycle Timestamps
  orderIngestedAt: string; // IST formatted string
  dispatchedAt?: string;   // IST formatted string
  expectedDeliveryAt: string; // IST formatted string
  deliveredAt?: string;    // IST formatted string
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  skuId: string;
  quantity: number;
  supplierName: string;
  stage: POStage;
  createdAt: string;
  leadTimeDays: number;
  targetBinId: string;
  dockScanned: boolean;
  putawayConfirmed: boolean;
  trackingBarcode: string;
  forOrderId?: string;
}

export interface Picker {
  id: string;
  name: string;
  status: 'idle' | 'picking' | 'paused';
  currentLocation: { x: number; y: number };
  assignedOrderId?: string;
  currentBinId?: string;
  pickPath: { x: number; y: number }[];
  totalTravelDistance: number;
}

export interface DecisionLog {
  id: string;
  timestamp: string; // IST Formatted
  type: LogType;
  message: string;
  detail?: string;
  severity: LogSeverity;
  status?: 'Resolved Autonomously' | 'Action Required';
  affectedOrderId?: string;
  affectedSkuId?: string;
  affectedBinId?: string;
  affectedPoId?: string;
}

export interface KPIStats {
  activeOrders: number;
  fulfillmentRate: number;
  avgPickTimeSeconds: number;
  bottleneckIndex: number;
  bottleneckStage: 'Picking' | 'QC / Packing' | 'Loading Dock' | 'Optimal Flow';
  criticalAlertsCount: number;
  totalVolumeDispatchedToday: number;
  inboundPOCount: number;
  inTransitConsignmentCount: number;
}

export interface CalendarLogisticsEvent {
  id: string;
  date: string; // YYYY-MM-DD
  timeIST: string;
  type: 'intake_surge' | 'vip_sla' | 'import_arrival' | 'export_dispatch';
  title: string;
  details: string;
  hubOrState: string;
  orderId?: string;
  poId?: string;
}
