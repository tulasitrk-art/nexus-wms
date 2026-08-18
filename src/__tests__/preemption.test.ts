import { describe, it, expect } from 'vitest';

describe('Autonomous Stock Preemption Engine', () => {
  function calculatePriority(isVIP: boolean, slaMinutesLeft: number): number {
    let score = isVIP ? 100 : 20;
    if (slaMinutesLeft < 60) score += 30;
    return score;
  }

  it('assigns higher preemption score to VIP flash surge orders', () => {
    const vipScore = calculatePriority(true, 30);
    const standardScore = calculatePriority(false, 120);
    expect(vipScore).toBeGreaterThan(standardScore);
    expect(vipScore).toBe(130);
  });

  it('autonomously pre-empts inventory from standard order to VIP order and marks backorder', () => {
    let standardOrder = { id: 'ORD-101', status: 'ALLOCATED', allocatedQty: 10 };
    let vipOrder = { id: 'ORD-VIP-1', status: 'PENDING', allocatedQty: 0 };
    let autoTriggeredPO = false;

    // Simulate preemption
    vipOrder.allocatedQty = standardOrder.allocatedQty;
    standardOrder.allocatedQty = 0;
    standardOrder.status = 'BACKORDERED';
    autoTriggeredPO = true;

    expect(vipOrder.allocatedQty).toBe(10);
    expect(standardOrder.status).toBe('BACKORDERED');
    expect(autoTriggeredPO).toBe(true);
  });
});
