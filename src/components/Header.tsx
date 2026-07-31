import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { Calendar, Lock, Menu, X, Search, ShieldCheck } from 'lucide-react';

export const Header: React.FC = () => {
  const { salonInfo, isAdminLoggedIn, openAdminModal, openBooking, openLookupModal } = useSalon();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#FDFCFB]/95 backdrop-blur-md border-b border-[#E5E1DA] text-[#2D2926] transition-all shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Main Brand Logo - Clicking Logo opens Admin Login / Panel */}
          <button
            onClick={openAdminModal}
            className="flex items-center gap-3 group text-left focus:outline-none"
            title="Acceso Administración (Click para ingresar clave)"
          >
            {salonInfo.logoUrl ? (
              <img
                src={salonInfo.logoUrl}
                alt={salonInfo.name}
                className="w-10 h-10 rounded-full object-cover border border-[#C4A484]/40 shadow-xs group-hover:scale-105 transition-all"
              />
            ) : (
              <div className="w-10 h-10 rounded-full bg-[#2D2926] text-[#FDFCFB] flex items-center justify-center font-serif text-sm italic font-semibold shadow-sm group-hover:bg-[#C4A484] transition-all group-active:scale-95">
                CA
              </div>
            )}
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="font-serif text-xl sm:text-2xl font-light italic tracking-tight text-[#2D2926] leading-none group-hover:text-[#C4A484] transition-colors">
                  {salonInfo.name || 'Claudia Abdala'}
                </span>
                {isAdminLoggedIn && (
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" title="Sesión Administrador Activa" />
                )}
              </div>
              <span className="text-[9px] uppercase tracking-[0.25em] text-[#8C8376] font-semibold mt-0.5">
                Reserva de Citas
              </span>
            </div>
          </button>

          {/* Navigation Links Desktop - Simplified for pure appointment booking */}
          <nav className="hidden md:flex items-center gap-8 text-[11px] uppercase tracking-[0.2em] font-medium text-[#8C8376]">
            <a href="#servicios" className="hover:text-[#2D2926] transition-colors">Servicios & Tarifas</a>
            <button
              onClick={openLookupModal}
              className="hover:text-[#2D2926] transition-colors uppercase tracking-[0.2em]"
            >
              Consultar Mi Cita
            </button>
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden sm:flex items-center gap-3">
            <button
              onClick={openLookupModal}
              className="flex items-center gap-1.5 text-[11px] uppercase tracking-widest font-semibold text-[#8C8376] hover:text-[#2D2926] px-3.5 py-2 rounded-full border border-[#E5E1DA] hover:border-[#C4A484] bg-white transition-all shadow-sm"
            >
              <Search className="w-3.5 h-3.5 text-[#C4A484]" />
              <span>Mi Cita</span>
            </button>

            <button
              onClick={() => openBooking()}
              className="flex items-center gap-2 bg-[#2D2926] hover:bg-[#C4A484] text-white px-5 py-2.5 rounded-full text-[11px] uppercase tracking-[0.2em] font-medium transition-all shadow-md active:scale-95"
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>Reservar Cita</span>
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex sm:hidden items-center gap-2">
            <button
              onClick={() => openBooking()}
              className="bg-[#2D2926] text-white p-2 rounded-full text-xs shadow-sm"
              aria-label="Agendar rápido"
            >
              <Calendar className="w-4 h-4" />
            </button>
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 text-[#2D2926]"
              aria-label="Menú"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="sm:hidden bg-[#FDFCFB] border-b border-[#E5E1DA] px-6 pt-4 pb-6 space-y-4 shadow-xl">
          <a
            href="#servicios"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-xs uppercase tracking-widest font-semibold text-[#8C8376] hover:text-[#2D2926]"
          >
            Ver Servicios & Tarifas
          </a>

          <div className="pt-2 flex flex-col gap-2">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openLookupModal();
              }}
              className="w-full flex items-center justify-center gap-2 py-2.5 text-xs uppercase tracking-widest font-semibold text-[#8C8376] border border-[#E5E1DA] rounded-xl bg-white"
            >
              <Search className="w-4 h-4 text-[#C4A484]" />
              Consultar mi cita agendada
            </button>

            <button
              onClick={() => {
                setMobileMenuOpen(false);
                openBooking();
              }}
              className="w-full flex items-center justify-center gap-2 py-3 bg-[#2D2926] text-white rounded-xl text-xs uppercase tracking-widest font-medium shadow-md"
            >
              <Calendar className="w-4 h-4" />
              Agendar Cita Ahora
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
