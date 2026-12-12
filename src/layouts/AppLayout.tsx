import React from 'react';
import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { TopBar } from '../components/layout/TopBar';
import { ToastContainer } from '../components/common/ToastContainer';
import { CommandPalette } from '../components/common/CommandPalette';

export const AppLayout: React.FC = () => {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#040b1a] text-white selection:bg-cyber-cyan/20 selection:text-cyber-cyan">
      {/* Left Sidebar (~190px - 210px) */}
      <Sidebar />

      {/* Main App Container */}
      <div className="flex-1 flex flex-col min-w-0 h-full overflow-hidden">
        {/* Top Bar */}
        <TopBar />

        {/* Dynamic Route Content */}
        <main className="flex-1 overflow-y-auto overflow-x-hidden p-3 sm:p-4 lg:p-5">
          <Outlet />
        </main>
      </div>

      {/* Command Palette Modal (Ctrl + K) */}
      <CommandPalette />

      {/* Reactive Cyber Toasts */}
      <ToastContainer />
    </div>
  );
};

export default AppLayout;
