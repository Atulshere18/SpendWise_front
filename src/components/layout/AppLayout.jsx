import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";

export default function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const closeSidebar = () => setSidebarOpen(false);

  return (
    <div className="min-h-screen" style={{ background: "var(--sw-bg)" }}>
      <Sidebar open={sidebarOpen} onClose={closeSidebar} />

      <div className="min-h-screen lg:pl-64">
        <Topbar onMenuClick={() => setSidebarOpen(true)} />
        <main className="sw-main-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
