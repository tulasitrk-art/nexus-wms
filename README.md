# NEXUS WMS 📦⚡

**NEXUS WMS** is an interactive, real-time Next-Gen Warehouse Management System built for high-throughput fulfillment centers. Featuring a dynamic 2D warehouse floor visualizer, pathfinding picker route optimization engine, chaos simulation sandbox, and real-time order processing Kanban.

![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?logo=typescript)
![React](https://img.shields.io/badge/React-19.0-61DAFB?logo=react)
![Vite](https://img.shields.io/badge/Vite-6.1-646CFF?logo=vite)
![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-06B6D4?logo=tailwindcss)
![Zustand](https://img.shields.io/badge/Zustand-5.0-764ABC)

---

## 🌟 Key Features

### 1. 📊 Command Center & Real-Time Analytics
* **Live KPI Dashboard**: Monitor throughput rates, order backlog, picker efficiency, and active warehouse capacity.
* **Audit Stream**: Log of system actions, inventory movements, and decision engine events.

### 2. 🗺️ Interactive 2D Warehouse Floor Map
* **Visual Bin Layout**: Grid representation of aisles, racks, storage bins, receiving bays, and shipping docks.
* **Bin Modal Inspector**: Deep-dive into specific bin items, capacity utilization, stock levels, and item status.
* **Pathfinding Engine**: Built-in algorithm to calculate optimal picking paths for warehouse staff, minimizing transit times.

### 3. 📋 Order Kanban & Fulfillment Workflow
* **Multi-Stage Tracking**: Drag and track orders across `Pending`, `Batching`, `Picking`, `Packing`, `Dispatched`, and `Delivered`.
* **Consignment Tracker & Digital Waybill**: Generate dynamic waybills with step-by-step shipment logs.

### 4. ⚡ Chaos Sandbox (Simulation Suite)
* **Stress Test Scenarios**: Inject VIP order surges, simulate picker breakdowns, supply chain delays, or sudden stock depletion to test system resilience.
* **Decision Engine Integration**: Dynamic re-prioritization and smart task reallocation during bottleneck scenarios.

### 5. 📥 Inbound Procurement & Quality Control
* **Purchase Order Management**: Track incoming shipments, dock arrivals, and QC checks before bin putaway.

### 6. 📅 Operational Calendar
* **Shift & Logistics Scheduling**: Schedule inbound freight, outbound dispatch deadlines, and warehouse maintenance windows.

### 7. 📦 SKU Inventory Management
* **Inventory Master Table**: Filter by SKU category, zone, or stock status. Includes low-stock alerts and safety thresholds.

---

## 🛠️ Tech Stack

* **Frontend**: [React 19](https://react.dev/), [TypeScript](https://www.typescriptlang.org/)
* **Build Tool**: [Vite 6](https://vitejs.dev/)
* **State Management**: [Zustand 5](https://github.com/pmndrs/zustand)
* **Styling**: [Tailwind CSS v4](https://tailwindcss.com/)
* **Icons**: [Lucide React](https://lucide.dev/)
* **Effects**: [canvas-confetti](https://www.npmjs.com/package/canvas-confetti)

---

## 🚀 Getting Started

### Prerequisites

Ensure you have [Node.js](https://nodejs.org/) (v18+) installed on your machine.

### Installation

1. **Clone the repository**:
   ```bash
   git clone https://github.com/tulasitrk-art/nexus-wms.git
   cd nexus-wms
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Start the development server**:
   ```bash
   npm run dev
   ```

4. Open your browser and navigate to `http://localhost:5173`.

---

## 📜 Scripts

* `npm run dev`: Launches local development server with HMR.
* `npm run build`: Compiles TypeScript and builds production assets into `dist/`.
* `npm run preview`: Previews production build locally.

---

## 📄 License

This project is open-source under the [MIT License](LICENSE).
