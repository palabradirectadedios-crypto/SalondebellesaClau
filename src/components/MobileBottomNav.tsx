import React from 'react';
import { useSalon } from '../context/SalonContext';
import { Calendar, Search, Scissors, ShieldCheck } from 'lucide-react';

export const MobileBottomNav: React.FC = () => {
  const { openBooking, openLookupModal, isAdminLoggedIn, openAdminModal } = useSalon();

  return (
    <div className="sm:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#2D2926]/95 backdrop-blur-md text-white border-t border-[#3D3733] px-2 py-2 shadow-2xl flex items-center justify-around">
      {/* 1. Reservar Cita */}
      <button
        onClick={() => openBooking()}
        className="flex flex-col items-center justify-center gap-1 text-[10px] font-medium text-white hover:text-[#C4A484] active:scale-95 transition-all py-1 px-2.5 min-w-[64px]"
      >
        <div className="w-8 h-8 rounded-full bg-[#C4A484] text-white flex items-center justify-center shadow-xs">
          <Calendar className="w-4 h-4" />
        </div>
        <span className="uppercase tracking-wider text-[9px] font-semibold">Agendar</span>
      </button>

      {/* 2. Mi Cita */}
      <button
        onClick={openLookupModal}
        className="flex flex-col items-center justify-center gap-1 text-[10px] font-medium text-[#E5E1DA] hover:text-white active:scale-95 transition-all py-1 px-2 min-w-[60px]"
      >
        <Search className="w-5 h-5 text-[#C4A484]" />
        <span className="uppercase tracking-wider text-[9px]">Mi Cita</span>
      </button>

      {/* 3. Servicios */}
      <a
        href="#servicios"
        className="flex flex-col items-center justify-center gap-1 text-[10px] font-medium text-[#E5E1DA] hover:text-white active:scale-95 transition-all py-1 px-2 min-w-[60px]"
      >
        <Scissors className="w-5 h-5 text-[#C4A484]" />
        <span className="uppercase tracking-wider text-[9px]">Servicios</span>
      </a>

      {/* 4. Admin Shortcut if logged in */}
      {isAdminLoggedIn && (
        <button
          onClick={openAdminModal}
          className="flex flex-col items-center justify-center gap-1 text-[10px] font-medium text-amber-300 hover:text-amber-200 active:scale-95 transition-all py-1 px-2 min-w-[60px]"
        >
          <ShieldCheck className="w-5 h-5 text-amber-400" />
          <span className="uppercase tracking-wider text-[9px] font-bold">Admin</span>
        </button>
      )}
    </div>
  );
};
