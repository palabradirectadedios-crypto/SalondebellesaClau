import React from 'react';
import { useSalon } from '../context/SalonContext';
import { MessageSquare, Instagram, Facebook, Lock } from 'lucide-react';
import { openWhatsappWeb } from '../utils/whatsapp';

export const Footer: React.FC = () => {
  const { salonInfo, openBooking, openAdminModal } = useSalon();

  return (
    <footer className="bg-[#FDFCFB] text-[#2D2926] border-t border-[#E5E1DA] pt-16 pb-12 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-12 border-b border-[#E5E1DA]">
          
          {/* Brand Col */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              {salonInfo.logoUrl ? (
                <img
                  src={salonInfo.logoUrl}
                  alt={salonInfo.name}
                  className="w-10 h-10 rounded-full object-cover border border-[#C4A484]/40 shadow-sm"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#2D2926] p-0.5 shadow-sm">
                  <div className="w-full h-full rounded-full border border-white/20 flex items-center justify-center">
                    <span className="font-serif italic text-white text-base font-normal">CA</span>
                  </div>
                </div>
              )}
              <div>
                <span className="font-serif text-lg font-normal text-[#2D2926] block">{salonInfo.name || 'Claudia Abdala'}</span>
                <span className="text-[10px] uppercase tracking-[0.2em] text-[#8C8376]">Beauty & Hair Studio</span>
              </div>
            </div>

            <p className="text-xs text-[#4A443D] max-w-sm leading-relaxed font-light">
              {salonInfo.tagline}. Especialistas en Balayage, cuidado capilar orgánico, uñas spa y visajismo facial.
            </p>

            <div className="flex items-center gap-2 text-[#8C8376]">
              <button
                onClick={() => openWhatsappWeb(salonInfo.whatsappNumber, 'Hola Claudia, quisiera consultar información.')}
                className="p-2.5 bg-white hover:bg-[#F5EFE6] text-[#2D2926] rounded-xl border border-[#E5E1DA] transition-colors shadow-sm"
                aria-label="WhatsApp"
              >
                <MessageSquare className="w-4 h-4" />
              </button>
              <a
                href="https://www.instagram.com/claudiaabdalastudio?igsh=MWtuZnkzemt3ZWkyMg=="
                target="_blank"
                rel="noreferrer"
                className="p-2.5 bg-white hover:bg-[#F5EFE6] text-[#2D2926] rounded-xl border border-[#E5E1DA] transition-colors shadow-sm"
                aria-label="Instagram"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="#"
                className="p-2.5 bg-white hover:bg-[#F5EFE6] text-[#2D2926] rounded-xl border border-[#E5E1DA] transition-colors shadow-sm"
                aria-label="Facebook"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-3 text-xs">
            <p className="font-serif font-normal text-[#2D2926] uppercase tracking-widest text-[11px]">Reservas</p>
            <ul className="space-y-2 text-[#8C8376] font-light">
              <li><a href="#servicios" className="hover:text-[#2D2926] transition-colors">Servicios & Tarifas</a></li>
              <li><button onClick={() => openBooking()} className="hover:text-[#2D2926] transition-colors">Agendar Cita en Línea</button></li>
            </ul>
          </div>

          {/* Contact & Booking */}
          <div className="md:col-span-4 space-y-3 text-xs">
            <p className="font-serif font-normal text-[#2D2926] uppercase tracking-widest text-[11px]">Atención & Citas</p>
            <p className="text-[#8C8376] font-light">{salonInfo.address}</p>
            <p className="text-[#2D2926] font-mono">{salonInfo.whatsappFormatted}</p>
            
            <button
              onClick={() => openBooking()}
              className="mt-2 w-full py-2.5 bg-[#2D2926] hover:bg-[#C4A484] text-white font-medium rounded-xl shadow-sm text-[10px] uppercase tracking-[0.2em] transition-all"
            >
              Agendar Cita en Línea
            </button>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#8C8376]">
          <p>© {new Date().getFullYear()} Claudia Abdala Studio. Todos los derechos reservados.</p>
          
          <div className="flex items-center gap-4">
            <button
              onClick={openAdminModal}
              className="hover:text-[#2D2926] transition-colors flex items-center gap-1 opacity-60 hover:opacity-100"
            >
              <Lock className="w-3 h-3 text-[#C4A484]" />
              <span>Acceso Administración</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
