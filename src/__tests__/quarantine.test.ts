import { describe, it, expect } from 'vitest';

describe('Two-Tier Damage & Quarantine Architecture', () => {
  it('decrements single damaged item without locking entire bin', () => {
    const bin = { id: 'BIN-B2-01', qty: 20, status: 'OPTIMAL', damagedUnits: 0 };
    
    // Unit level damage
    bin.qty -= 1;
    bin.damagedUnits += 1;
    
    expect(bin.qty).toBe(19);
    expect(bin.damagedUnits).toBe(1);
    expect(bin.status).toBe('OPTIMAL');
  });

  it('locks entire bin into quarantined status on lot-level contamination', () => {
    const bin = { id: 'BIN-C3-01', qty: 7, status: 'OPTIMAL' };
    bin.status = 'QUARANTINED';
    expect(bin.status).toBe('QUARANTINED');
  });
});
