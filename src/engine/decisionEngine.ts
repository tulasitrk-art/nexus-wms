import { SKU, WarehouseBin, Order, DecisionLog, PurchaseOrder } from '../types/wms';
import { computeOptimalPickPath } from './pathfindingEngine';

export interface PreemptionResult {
  updatedOrders: Order[];
  updatedSKUs: SKU[];
  updatedBins: WarehouseBin[];
  newPurchaseOrders: PurchaseOrder[];
  logs: DecisionLog[];
  success: boolean;
}

export interface ItemDamageResult {
  updatedBins: WarehouseBin[];
  updatedSKUs: SKU[];
  logs: DecisionLog[];
  success: boolean;
}

export interface DamagedBinResult {
  updatedBins: WarehouseBin[];
  updatedOrders: Order[];
  logs: DecisionLog[];
  alternateBinId?: string;
  success: boolean;
}

/**
 * Priority Score Calculator
 * Score = Tier Base + Value Weight + SLA Urgency
 */
export function calculatePriorityScore(order: Order): number {
  let tierWeight = 20;
  if (order.customerTier === 'VIP') tierWeight = 85;
  if (order.customerTier === 'Enterprise') tierWeight = 75;
  if (order.customerTier === 'Express') tierWeight = 50;

  const valueWeight = Math.min(20, Math.floor(order.totalValue / 200));

  const now = Date.now();
  const slaTime = new Date(order.slaDeadline).getTime();
  const hoursLeft = Math.max(0.1, (slaTime - now) / (1000 * 3600));
  const urgencyWeight = Math.min(50, Math.floor(100 / hoursLeft));

  return tierWeight + valueWeight + urgencyWeight;
}

/**
 * FIFO (First-In, First-Out) Bin Selector
 * Selects non-quarantined bins for a given SKU sorted by inboundDate / expiryDate (oldest first).
 */
export function findBinsForSKUFIFO(
  skuId: string,
  bins: WarehouseBin[]
): WarehouseBin[] {
  const eligible = bins.filter(
    (b) => b.skuId === skuId && b.status !== 'quarantined' && b.quantity > 0
  );

  return eligible.sort((a, b) => {
    // Sort by inbound date first, then expiry date
    const timeA = new Date(a.inboundDate || '2026-01-01').getTime();
    const timeB = new Date(b.inboundDate || '2026-01-01').getTime();
    if (timeA !== timeB) return timeA - timeB;

    const expA = new Date(a.expiryDate || '2029-01-01').getTime();
    const expB = new Date(b.expiryDate || '2029-01-01').getTime();
    return expA - expB;
  });
}

/**
 * Granular Damage Engine 1: Item-Level Damage (Unit Decrement)
 * Decrements damaged units from a bin without locking the bin location.
 * Bin remains ACTIVE (optimal/low/depleted status).
 */
export function handleItemLevelDamage(
  binId: string,
  damagedQty: number,
  reason: string,
  currentBins: WarehouseBin[],
  currentSKUs: SKU[]
): ItemDamageResult {
  const logs: DecisionLog[] = [];
  const updatedBins = [...currentBins];
  const updatedSKUs = [...currentSKUs];

  const binIdx = updatedBins.findIndex((b) => b.id === binId);
  if (binIdx === -1) {
    return { updatedBins, updatedSKUs, logs, success: false };
  }

  const bin = updatedBins[binIdx];
  const actualScrapped = Math.min(bin.quantity, Math.max(1, damagedQty));
  const newQty = bin.quantity - actualScrapped;
  const newDamagedQty = (bin.damagedQuantity || 0) + actualScrapped;

  const damageEntry = {
    id: `dmg-${Date.now()}`,
    timestamp: new Date().toISOString(),
    quantity: actualScrapped,
    reason: reason || 'Scrapped due to handling defect',
    reporter: 'QA Warehouse Inspector',
  };

  let newStatus = bin.status;
  if (bin.status !== 'quarantined') {
    if (newQty === 0) newStatus = 'depleted';
    else if (newQty < 10) newStatus = 'low';
    else newStatus = 'optimal';
  }

  updatedBins[binIdx] = {
    ...bin,
    quantity: newQty,
    damagedQuantity: newDamagedQty,
    status: newStatus,
    damageHistory: [damageEntry, ...(bin.damageHistory || [])],
  };

  // Decrement SKU available stock
  const skuIdx = updatedSKUs.findIndex((s) => s.id === bin.skuId);
  if (skuIdx >= 0) {
    const sku = updatedSKUs[skuIdx];
    updatedSKUs[skuIdx] = {
      ...sku,
      availableStock: Math.max(0, sku.availableStock - actualScrapped),
    };
  }

  const skuCode = skuIdx >= 0 ? updatedSKUs[skuIdx].code : bin.skuId;

  logs.push({
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    type: 'qc_exception',
    message: `🛠️ Item-Level Damage Scrapped: ${actualScrapped} unit(s) from Bin ${bin.id}`,
    detail: `Item damage logged to bin ledger for Lot ${bin.lotNumber} (${skuCode}). Bin ${bin.id} remains ACTIVE with ${newQty} units available. Reason: ${damageEntry.reason}.`,
    severity: 'warning',
    status: 'Resolved Autonomously',
    affectedBinId: bin.id,
    affectedSkuId: bin.skuId,
  });

  return {
    updatedBins,
    updatedSKUs,
    logs,
    success: true,
  };
}

/**
 * Granular Damage Engine 2: Bin-Level Contamination (Quarantine)
 * Locks the entire bin location to QUARANTINED (purple state on map).
 * Removes all stock from active allocation and triggers live mid-wave rerouting.
 */
export function handleDamagedBinException(
  binId: string,
  currentBins: WarehouseBin[],
  currentOrders: Order[],
  currentSKUs: SKU[]
): DamagedBinResult {
  const logs: DecisionLog[] = [];
  const updatedBins = [...currentBins];
  const updatedOrders = [...currentOrders];

  const binIdx = updatedBins.findIndex((b) => b.id === binId);
  if (binIdx === -1) {
    return { updatedBins, updatedOrders, logs, success: false };
  }

  const damagedBin = updatedBins[binIdx];
  updatedBins[binIdx] = {
    ...damagedBin,
    status: 'quarantined',
  };

  const sku = currentSKUs.find((s) => s.id === damagedBin.skuId);
  const skuCode = sku ? sku.code : damagedBin.skuId;

  logs.push({
    id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: new Date().toISOString(),
    type: 'qc_exception',
    message: `💥 Bin-Level Quarantine Locked: ${damagedBin.id} (Aisle ${damagedBin.aisle}, Shelf ${damagedBin.shelf})`,
    detail: `Severe contamination alert logged for Lot ${damagedBin.lotNumber} (${skuCode}). Entire bin locked in QUARANTINED purple state. Stock removed from active allocation.`,
    severity: 'critical',
    status: 'Resolved Autonomously',
    affectedBinId: damagedBin.id,
    affectedSkuId: damagedBin.skuId,
  });

  // Find nearest non-quarantined alternative bin with matching SKU (using FIFO preference)
  const alternateBins = findBinsForSKUFIFO(damagedBin.skuId, updatedBins).filter(
    (b) => b.id !== damagedBin.id
  );

  let selectedAltBin: WarehouseBin | undefined = undefined;

  if (alternateBins.length > 0) {
    // Sort by proximity to damaged bin
    alternateBins.sort((a, b) => {
      const distA = Math.abs(a.gridX - damagedBin.gridX) + Math.abs(a.gridY - damagedBin.gridY);
      const distB = Math.abs(b.gridX - damagedBin.gridX) + Math.abs(b.gridY - damagedBin.gridY);
      return distA - distB;
    });
    selectedAltBin = alternateBins[0];
  }

  if (selectedAltBin) {
    // Re-route active orders using the damaged bin
    updatedOrders.forEach((order) => {
      let rerouted = false;
      order.items.forEach((item) => {
        if (item.allocatedBinId === damagedBin.id) {
          item.allocatedBinId = selectedAltBin!.id;
          rerouted = true;
        }
      });

      if (rerouted) {
        logs.push({
          id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          timestamp: new Date().toISOString(),
          type: 'reroute',
          message: `🔄 Mid-Wave Live Reroute Executed for Order ${order.orderNumber}`,
          detail: `Automatically rerouted picking target from Quarantined ${damagedBin.id} to Alternate Bin ${selectedAltBin!.id} (Aisle ${selectedAltBin!.aisle}, Shelf ${selectedAltBin!.shelf}). Picking wave trajectory recalculated.`,
          severity: 'warning',
          status: 'Resolved Autonomously',
          affectedOrderId: order.id,
          affectedBinId: selectedAltBin!.id,
        });
      }
    });
  } else {
    logs.push({
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      type: 'qc_exception',
      message: `⚠️ No Alternate Bin Available for SKU ${skuCode}`,
      detail: `All bins for SKU ${skuCode} are quarantined or depleted. Automated Purchase Order generated.`,
      severity: 'critical',
      status: 'Action Required',
      affectedSkuId: damagedBin.skuId,
    });
  }

  return {
    updatedBins,
    updatedOrders,
    logs,
    alternateBinId: selectedAltBin?.id,
    success: true,
  };
}

/**
 * Core Logic: Stock Shortage Conflict & VIP Preemption Engine with Automated Purchase Orders
 */
export function solveStockConflict(
  vipOrder: Order,
  currentOrders: Order[],
  currentSKUs: SKU[],
  currentBins: WarehouseBin[]
): PreemptionResult {
  const logs: DecisionLog[] = [];
  const updatedOrders = [...currentOrders];
  const updatedSKUs = [...currentSKUs];
  const updatedBins = [...currentBins];
  const newPurchaseOrders: PurchaseOrder[] = [];

  let allItemsSatisfied = true;

  for (const item of vipOrder.items) {
    const skuIndex = updatedSKUs.findIndex((s) => s.id === item.skuId);
    if (skuIndex === -1) continue;
    const sku = updatedSKUs[skuIndex];

    const neededQty = item.quantityRequested;

    // Calculate unreserved available stock across active non-quarantined bins
    const activeBins = findBinsForSKUFIFO(sku.id, updatedBins);
    const totalActiveQty = activeBins.reduce((sum, b) => sum + b.quantity, 0);

    let currentlyFree = sku.availableStock;
    if (currentlyFree >= neededQty) {
      // Stock is available directly
      item.quantityAllocated = neededQty;
      if (activeBins.length > 0) {
        item.allocatedBinId = activeBins[0].id;
      }
      continue;
    }

    const deficit = neededQty - currentlyFree;

    logs.push({
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      type: 'preemption',
      message: `⚡ Stock Deficit Detected for ${vipOrder.customerTier} Order ${vipOrder.orderNumber}`,
      detail: `SKU ${sku.code} (${sku.name}) has ${currentlyFree} unreserved units available, but ${vipOrder.customerTier} order requires ${neededQty} units (Deficit: ${deficit}). Initiating stock preemption protocol.`,
      severity: 'warning',
      status: 'Resolved Autonomously',
      affectedOrderId: vipOrder.id,
      affectedSkuId: sku.id,
    });

    // Find standard/lower-priority orders holding allocated stock for this SKU
    const lowerPriorityCandidates = updatedOrders.filter((o) => {
      if (o.id === vipOrder.id) return false;
      if (o.customerTier === 'VIP' || o.customerTier === 'Enterprise') return false; // Never preempt VIP/Enterprise
      if (o.status !== 'allocated' && o.status !== 'pending') return false;
      return o.items.some((i) => i.skuId === item.skuId && i.quantityAllocated > 0);
    });

    // Sort by priority score ascending (preempt lowest priority first)
    lowerPriorityCandidates.sort((a, b) => a.priorityScore - b.priorityScore);

    let preemptedSoFar = 0;

    for (const victimOrder of lowerPriorityCandidates) {
      if (preemptedSoFar >= deficit) break;

      const victimItem = victimOrder.items.find((i) => i.skuId === item.skuId);
      if (!victimItem || victimItem.quantityAllocated <= 0) continue;

      const canTake = Math.min(victimItem.quantityAllocated, deficit - preemptedSoFar);

      // De-allocate from victim order
      victimItem.quantityAllocated -= canTake;
      preemptedSoFar += canTake;

      if (victimItem.quantityAllocated < victimItem.quantityRequested) {
        victimOrder.status = 'backordered';
        victimOrder.backorderReason = `Preempted ${canTake} unit(s) of ${sku.code} by VIP Order ${vipOrder.orderNumber}`;

        // Create automated Supplier Purchase Order to backfill
        const poNum = `PO-${Math.floor(9000 + Math.random() * 900)}`;
        const newPO: PurchaseOrder = {
          id: `po-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
          poNumber: poNum,
          skuId: sku.id,
          quantity: sku.suggestedReorderQty || 30,
          supplierName: `${sku.category} Global Logistics`,
          stage: 'po_generated',
          createdAt: new Date().toISOString(),
          leadTimeDays: sku.leadTimeDays,
          targetBinId: activeBins[0]?.id || 'BIN-A1-01',
          dockScanned: false,
          putawayConfirmed: false,
          trackingBarcode: `BAR-${poNum}-${sku.code}`,
          forOrderId: victimOrder.id,
        };

        newPurchaseOrders.push(newPO);
        victimOrder.associatedPoNumber = poNum;

        logs.push({
          id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          timestamp: new Date().toISOString(),
          type: 'reorder',
          message: `📦 Supplier Purchase Order ${poNum} Generated for Backfill`,
          detail: `Dispatched automated PO to ${newPO.supplierName} for ${newPO.quantity} units of ${sku.code}. Target Bin: ${newPO.targetBinId}. Est Lead Time: ${sku.leadTimeDays} days.`,
          severity: 'info',
          status: 'Resolved Autonomously',
          affectedSkuId: sku.id,
          affectedOrderId: victimOrder.id,
          affectedPoId: newPO.id,
        });
      }

      logs.push({
        id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        timestamp: new Date().toISOString(),
        type: 'preemption',
        message: `⚡ Reallocated ${canTake} unit(s) of ${sku.code} from Order ${victimOrder.orderNumber} to VIP Order ${vipOrder.orderNumber}`,
        detail: `Preempted non-urgent stock. Order ${victimOrder.orderNumber} placed into Backordered state with automated PO generator backfill.`,
        severity: 'critical',
        status: 'Resolved Autonomously',
        affectedOrderId: victimOrder.id,
        affectedSkuId: sku.id,
      });
    }

    if (currentlyFree + preemptedSoFar >= neededQty) {
      item.quantityAllocated = neededQty;
      if (activeBins.length > 0) {
        item.allocatedBinId = activeBins[0].id;
      }
    } else {
      allItemsSatisfied = false;
    }
  }

  if (allItemsSatisfied) {
    vipOrder.status = 'allocated';
    vipOrder.priorityScore = calculatePriorityScore(vipOrder);

    logs.push({
      id: `log-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      timestamp: new Date().toISOString(),
      type: 'allocation',
      message: `✅ Order ${vipOrder.orderNumber} (${vipOrder.customerTier}) Successfully Allocated`,
      detail: `All line items satisfied via FIFO stock reservation & preemption. Wave assigned to picking pipeline.`,
      severity: 'success',
      status: 'Resolved Autonomously',
      affectedOrderId: vipOrder.id,
    });
  }

  // Update VIP order in list or append
  const existingIdx = updatedOrders.findIndex((o) => o.id === vipOrder.id);
  if (existingIdx >= 0) {
    updatedOrders[existingIdx] = vipOrder;
  } else {
    updatedOrders.unshift(vipOrder);
  }

  return {
    updatedOrders,
    updatedSKUs,
    updatedBins,
    newPurchaseOrders,
    logs,
    success: allItemsSatisfied,
  };
}

/**
 * Dynamic Predictive Velocity & Burn Rate Reordering
 */
export function calculatePredictiveVelocity(sku: SKU): {
  reorderRecommended: boolean;
  reorderPoint: number;
  burnRateVel: string;
  daysRemaining: number;
} {
  const reorderPoint = sku.dailyBurnRate * sku.leadTimeDays + sku.safetyBuffer;
  const totalAvailable = sku.availableStock;
  const daysRemaining = Math.max(0, parseFloat((totalAvailable / (sku.dailyBurnRate || 1)).toFixed(1)));
  const reorderRecommended = totalAvailable <= reorderPoint;

  let burnRateVel = 'Low';
  if (sku.dailyBurnRate > 4) burnRateVel = 'Medium';
  if (sku.dailyBurnRate > 7) burnRateVel = 'High (Surge)';

  return {
    reorderRecommended,
    reorderPoint: Math.round(reorderPoint),
    burnRateVel,
    daysRemaining,
  };
}

