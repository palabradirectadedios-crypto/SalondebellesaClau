import React from 'react';
import { useSalon } from '../context/SalonContext';
import { MapPin, Clock, MessageSquare, Instagram, Calendar } from 'lucide-react';
import { openWhatsappWeb } from '../utils/whatsapp';

export const LocationHoursSection: React.FC = () => {
  const { salonInfo, schedule, openBooking } = useSalon();

  return (
    <section id="ubicacion" className="py-20 bg-[#FDFCFB] text-[#2D2926] border-t border-[#E5E1DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          
          {/* Info Column */}
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#8C8376] font-semibold flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#C4A484]" />
              <span>Visítanos</span>
            </p>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light italic tracking-tight text-[#2D2926]">
              Ubicación & Contacto
            </h2>

            <p className="text-sm text-[#4A443D] font-light">
              Estamos ubicadas en un sector exclusivo de la ciudad, con parqueadero privado y atención personalizada.
            </p>

            <div className="space-y-4 pt-2">
              <div className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-[#E5E1DA] shadow-sm">
                <MapPin className="w-5 h-5 text-[#C4A484] shrink-0 mt-0.5" />
                <div>
                  <p className="font-serif font-normal text-base text-[#2D2926]">Dirección del Estudio</p>
                  <p className="text-xs text-[#8C8376] mt-0.5">{salonInfo.address}</p>
                  <p className="text-xs text-[#8C8376]">{salonInfo.city}</p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-[#E5E1DA] shadow-sm">
                <MessageSquare className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="font-serif font-normal text-base text-[#2D2926]">WhatsApp & Reservas Directas</p>
                  <p className="text-xs text-[#8C8376] mt-0.5">{salonInfo.whatsappFormatted}</p>
                  <button
                    onClick={() => openWhatsappWeb(salonInfo.whatsappNumber, '¡Hola Claudia! Quisiera información sobre tus servicios y disponibilidad.')}
                    className="inline-flex items-center gap-1.5 text-xs text-emerald-700 font-medium hover:underline mt-1.5"
                  >
                    Abrir Chat de WhatsApp
                  </button>
                </div>
              </div>

              <div className="flex items-start gap-4 p-5 bg-white rounded-2xl border border-[#E5E1DA] shadow-sm">
                <Instagram className="w-5 h-5 text-[#C4A484] shrink-0 mt-0.5" />
                <div>
                  <p className="font-serif font-normal text-base text-[#2D2926]">Síguenos en Redes Sociales</p>
                  <a
                    href="https://www.instagram.com/claudiaabdalastudio?igsh=MWtuZnkzemt3ZWkyMg=="
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-[#C4A484] font-medium hover:underline mt-0.5"
                  >
                    Instagram: {salonInfo.instagram}
                  </a>
                  <p className="text-xs text-[#8C8376] mt-0.5">Facebook: {salonInfo.facebook}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Schedule Column */}
          <div className="lg:col-span-6 bg-white p-8 sm:p-10 rounded-3xl border border-[#E5E1DA] space-y-6 shadow-md shadow-[#F5EFE6]">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-[#F5EFE6] rounded-2xl text-[#C4A484]">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-serif font-normal text-2xl text-[#2D2926]">Horarios de Atención</h3>
                <p className="text-xs text-[#8C8376]">Gestión y disponibilidad de agenda</p>
              </div>
            </div>

            <div className="space-y-3 divide-y divide-[#E5E1DA]">
              {schedule.map((day) => (
                <div key={day.dayOfWeek} className="pt-3 flex items-center justify-between text-xs sm:text-sm">
                  <span className="font-medium text-[#2D2926] uppercase tracking-wider text-[11px]">{day.dayName}</span>
                  {day.isOpen ? (
                    <span className="text-[#4A443D] font-mono text-xs">
                      {day.openTime} hrs - {day.closeTime} hrs
                    </span>
                  ) : (
                    <span className="text-rose-700 font-medium uppercase text-[10px] bg-rose-50 px-2 py-0.5 rounded border border-rose-200">
                      Cerrado
                    </span>
                  )}
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-[#E5E1DA]">
              <button
                onClick={() => openBooking()}
                className="w-full py-3.5 bg-[#2D2926] hover:bg-[#C4A484] text-white font-medium text-[11px] uppercase tracking-[0.2em] rounded-xl shadow-md flex items-center justify-center gap-2 transition-all transform active:scale-[0.98]"
              >
                <Calendar className="w-4 h-4" />
                <span>Agendar Cita en Línea</span>
              </button>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
};
