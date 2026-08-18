import React, { useState } from 'react';
import { useWMSStore } from './store/useWMSStore';
import { Header } from './components/layout/Header';
import { ChaosSandbox } from './components/layout/ChaosSandbox';
import { CommandCenter } from './components/dashboard/CommandCenter';
import { WarehouseMap } from './components/map/WarehouseMap';
import { OrderKanban } from './components/kanban/OrderKanban';
import { SKUInventoryTable } from './components/inventory/SKUInventoryTable';
import { InboundProcurement } from './components/inbound/InboundProcurement';
import { OperationalCalendar } from './components/calendar/OperationalCalendar';
import { CreateOrderModal } from './components/modals/CreateOrderModal';
import { VipOrderSurgeModal } from './components/modals/VipOrderSurgeModal';
import { AboutModal } from './components/modals/AboutModal';
import { ConsignmentTrackerModal } from './components/modals/ConsignmentTrackerModal';

export function App() {
  const { 
    activeTab, 
    isVipModalOpen, 
    selectedTrackingOrderId, 
    setSelectedTrackingOrderId, 
    orders 
  } = useWMSStore();

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isAboutModalOpen, setIsAboutModalOpen] = useState(false);

  const trackingOrder = orders.find((o) => o.id === selectedTrackingOrderId);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-cyan-500 selection:text-slate-950">
      {/* Top Sticky Header */}
      <Header 
        onOpenCreateOrder={() => setIsCreateModalOpen(true)} 
        onOpenAbout={() => setIsAboutModalOpen(true)}
      />

      {/* Main Layout Body */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        {/* Chaos Sandbox Sidebar */}
        <ChaosSandbox />

        {/* Dynamic Main View Tab */}
        <main className="flex-1 p-4 lg:p-6 overflow-y-auto">
          {activeTab === 'command-center' && <CommandCenter />}
          {activeTab === 'floor-map' && <WarehouseMap />}
          {activeTab === 'kanban' && <OrderKanban />}
          {activeTab === 'calendar' && <OperationalCalendar />}
          {activeTab === 'procurement' && <InboundProcurement />}
          {activeTab === 'inventory' && <SKUInventoryTable />}
        </main>
      </div>

      {/* Create Order Modal */}
      {isCreateModalOpen && (
        <CreateOrderModal onClose={() => setIsCreateModalOpen(false)} />
      )}

      {/* VIP Order Surge & Preemption Interactive Modal */}
      {isVipModalOpen && (
        <VipOrderSurgeModal onClose={() => useWMSStore.getState().setIsVipModalOpen(false)} />
      )}

      {/* About Application & Developer Modal */}
      {isAboutModalOpen && (
        <AboutModal onClose={() => setIsAboutModalOpen(false)} />
      )}

      {/* Live Consignment Tracker & Waybill Modal */}
      {trackingOrder && (
        <ConsignmentTrackerModal 
          order={trackingOrder} 
          onClose={() => setSelectedTrackingOrderId(null)} 
        />
      )}
    </div>
  );
}

export default App;
