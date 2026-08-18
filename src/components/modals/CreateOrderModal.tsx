import React, { useState } from 'react';
import { useWMSStore } from '../../store/useWMSStore';
import { CustomerTier } from '../../types/wms';
import { X, Plus, Trash2, ShoppingBag } from 'lucide-react';

interface CreateOrderModalProps {
  onClose: () => void;
}

export const CreateOrderModal: React.FC<CreateOrderModalProps> = ({ onClose }) => {
  const { skus, createManualOrder } = useWMSStore();

  const [customerName, setCustomerName] = useState('');
  const [customerTier, setCustomerTier] = useState<CustomerTier>('Standard');
  const [items, setItems] = useState<{ skuId: string; qty: number }[]>([
    { skuId: skus[0]?.id || 'sku-1', qty: 2 },
  ]);

  const handleAddItem = () => {
    setItems([...items, { skuId: skus[0]?.id || 'sku-1', qty: 1 }]);
  };

  const handleRemoveItem = (index: number) => {
    setItems(items.filter((_, idx) => idx !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName.trim() || items.length === 0) return;

    createManualOrder(customerName, customerTier, items);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <form
        onSubmit={handleSubmit}
        className="relative w-full max-w-lg bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl flex flex-col gap-5 animate-in fade-in zoom-in duration-200"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-3 border-b border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Create New Fulfillment Order</h3>
              <p className="text-xs text-slate-400 font-mono">Ingest Custom Customer Order</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Inputs */}
        <div className="flex flex-col gap-4">
          
          {/* Customer Name */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-300">Customer Name / Organization</label>
            <input
              type="text"
              required
              placeholder="e.g. Northrop Grumman Systems"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="px-3.5 py-2.5 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
            />
          </div>

          {/* Customer Tier */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-slate-300">Priority Tier SLA</label>
            <div className="grid grid-cols-3 gap-2">
              {(['Standard', 'Express', 'VIP'] as CustomerTier[]).map((tier) => (
                <button
                  type="button"
                  key={tier}
                  onClick={() => setCustomerTier(tier)}
                  className={`py-2 rounded-xl text-xs font-bold font-mono transition-all ${
                    customerTier === tier
                      ? tier === 'VIP'
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black shadow-md'
                        : 'bg-cyan-500 text-slate-950 font-black shadow-md'
                      : 'bg-slate-950 border border-slate-800 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tier}
                </button>
              ))}
            </div>
          </div>

          {/* Line Items */}
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-slate-300">Requested Items</label>
              <button
                type="button"
                onClick={handleAddItem}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Add Item
              </button>
            </div>

            <div className="flex flex-col gap-2 max-h-40 overflow-y-auto pr-1">
              {items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <select
                    value={item.skuId}
                    onChange={(e) => {
                      const newItems = [...items];
                      newItems[idx].skuId = e.target.value;
                      setItems(newItems);
                    }}
                    className="flex-1 px-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-500"
                  >
                    {skus.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.code} — {s.name} (${s.unitCost})
                      </option>
                    ))}
                  </select>

                  <input
                    type="number"
                    min="1"
                    max="50"
                    value={item.qty}
                    onChange={(e) => {
                      const newItems = [...items];
                      newItems[idx].qty = Math.max(1, parseInt(e.target.value) || 1);
                      setItems(newItems);
                    }}
                    className="w-16 px-2.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-mono text-white focus:outline-none focus:border-cyan-500 text-center"
                  />

                  {items.length > 1 && (
                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="p-2 text-red-400 hover:bg-slate-800 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Submit */}
        <button
          type="submit"
          className="mt-2 py-3 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white text-xs font-bold shadow-lg transition-all"
        >
          Submit & Ingest Order
        </button>
      </form>
    </div>
  );
};
