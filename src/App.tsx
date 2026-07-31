import React, { useState } from 'react';
import { SalonProvider, useSalon } from './context/SalonContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { ServicesSection } from './components/ServicesSection';
import { Footer } from './components/Footer';

import { BookingModal } from './components/BookingModal';
import { ClientAppointmentsLookupModal } from './components/ClientAppointmentsLookupModal';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { NotificationToast } from './components/NotificationToast';
import { MobileBottomNav } from './components/MobileBottomNav';

import { ShieldCheck, Eye, LogOut } from 'lucide-react';

const MainAppContent: React.FC = () => {
  const { isAdminLoggedIn, logoutAdmin } = useSalon();
  const [showPublicPreview, setShowPublicPreview] = useState(false);

  // If admin is logged in and NOT in public preview mode, render full-screen Admin Portal
  if (isAdminLoggedIn && !showPublicPreview) {
    return (
      <div className="min-h-screen bg-[#FDFCFB] font-sans text-[#2D2926] antialiased selection:bg-[#C4A484] selection:text-white">
        <div className="bg-[#2D2926] text-white px-4 sm:px-6 py-2.5 text-xs font-medium flex items-center justify-between border-b border-[#3D3733]">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#C4A484]" />
            <span className="font-serif tracking-wide text-sm">Claudia Abdala Studio — Panel de Administración</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPublicPreview(true)}
              className="flex items-center gap-1.5 bg-[#3D3733] hover:bg-[#C4A484] text-[#E5E1DA] hover:text-white px-3 py-1.5 rounded-xl text-[11px] transition-all"
              title="Ver el sitio como lo ven tus clientes"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Ver Sitio Cliente</span>
            </button>
            <button
              onClick={logoutAdmin}
              className="flex items-center gap-1.5 bg-rose-900/80 hover:bg-rose-800 text-white px-3 py-1.5 rounded-xl text-[11px] transition-all"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Cerrar Sesión</span>
            </button>
          </div>
        </div>

        <AdminDashboard />
        <NotificationToast />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDFCFB] font-sans text-[#2D2926] antialiased selection:bg-[#C4A484] selection:text-white pb-16 sm:pb-0">
      {/* Admin Floating Banner if logged in and in preview mode */}
      {isAdminLoggedIn && showPublicPreview && (
        <div className="bg-[#2D2926] text-[#E5E1DA] border-b border-[#C4A484]/40 px-3 sm:px-4 py-2.5 text-xs font-medium flex items-center justify-between sticky top-0 z-50 shadow-md">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#C4A484]" />
            <span className="truncate text-[11px] sm:text-xs">Modo Vista Previa Cliente (Sesión Claudia)</span>
          </div>
          <button
            onClick={() => setShowPublicPreview(false)}
            className="bg-[#C4A484] hover:bg-[#b08e6f] text-white px-3 py-1.5 rounded-xl font-medium text-[10px] sm:text-[11px] transition-all uppercase tracking-wider whitespace-nowrap ml-2"
          >
            Volver al Panel
          </button>
        </div>
      )}

      <Header />
      <main>
        <Hero />
        <ServicesSection />
      </main>
      <Footer />

      {/* Global Modals & Mobile Navigation */}
      <BookingModal />
      <ClientAppointmentsLookupModal />
      <AdminLoginModal />
      <MobileBottomNav />
      <NotificationToast />
    </div>
  );
};

export default function App() {
  return (
    <SalonProvider>
      <MainAppContent />
    </SalonProvider>
  );
}
