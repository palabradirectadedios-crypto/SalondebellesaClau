import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { SALON_IMAGES } from '../data/initialData';
import { Calendar, Star, Sparkles, CheckCircle2, ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';

export const Hero: React.FC = () => {
  const { openBooking } = useSalon();

  return (
    <section className="relative overflow-hidden bg-[#FDFCFB] text-[#2D2926] pt-10 pb-16 lg:py-20">
      {/* Subtle Background Glows */}
      <div className="absolute top-10 left-10 w-80 h-80 bg-[#F5EFE6] rounded-full blur-[90px] opacity-70 -z-10 pointer-events-none" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#F5EFE6] rounded-full blur-[110px] opacity-60 -z-10 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          
          {/* Left Column: Atmosphere & Context */}
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-7 space-y-8"
          >
            {/* Eyebrow & Rating */}
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white border border-[#E5E1DA] text-[10px] uppercase tracking-[0.2em] font-semibold text-[#8C8376] shadow-sm">
                <div className="flex text-[#C4A484]">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-current" />
                  ))}
                </div>
                <span>4.9 / 5.0 — Cuidado Capilar & Estilismo de Autor</span>
              </div>
            </div>

            <div className="relative">
              <p className="text-[10px] uppercase tracking-[0.3em] text-[#8C8376] mb-2 font-semibold">
                Claudia Abdala Beauty Studio
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-light tracking-tighter italic font-serif leading-[1.05] text-[#2D2926]">
                Transformamos tu esencia en <span className="italic font-normal text-[#C4A484]">arte</span>.
              </h1>
            </div>

            <p className="text-base sm:text-lg font-light text-[#4A443D] leading-relaxed max-w-xl">
              Un espacio exclusivo donde cada detalle está diseñado para tu bienestar. Especialistas en <strong className="font-semibold text-[#2D2926]">Balayage</strong>, tratamiento capilar orgánico, visajismo y manicura spa.
            </p>

            {/* Editorial Feature List */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-4">
                <div className="w-8 h-[1px] bg-[#C4A484]" />
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#8C8376] font-medium">Atención 100% Personalizada con Cita Previa</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-8 h-[1px] bg-[#C4A484]" />
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#8C8376] font-medium">Confirmación Inmediata vía WhatsApp</span>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-8 h-[1px] bg-[#C4A484]" />
                <span className="text-[11px] uppercase tracking-[0.2em] text-[#8C8376] font-medium">Productos Orgánicos de Lujo & Diagnóstico Capilar</span>
              </div>
            </div>

            {/* Quick Availability slots preview banner */}
            <div className="bg-white border border-[#E5E1DA] p-4 sm:p-5 rounded-2xl shadow-sm max-w-lg">
              <p className="text-[10px] uppercase tracking-widest text-[#8C8376] mb-3 font-semibold flex items-center justify-between">
                <span>Horarios Populares de Cita</span>
                <span className="text-emerald-700 font-bold text-[9px] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">Agenda Abierta</span>
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                <div className="bg-[#FDFCFB] py-2 px-3 text-center border border-[#E5E1DA] rounded-lg text-[#2D2926] font-mono">09:00</div>
                <div className="bg-[#FDFCFB] py-2 px-3 text-center border border-[#E5E1DA] rounded-lg text-[#8C8376] font-mono opacity-50 line-through">11:30</div>
                <div className="bg-[#C4A484] text-white py-2 px-3 text-center rounded-lg font-mono font-medium shadow-sm">14:00</div>
                <div className="bg-[#FDFCFB] py-2 px-3 text-center border border-[#E5E1DA] rounded-lg text-[#2D2926] font-mono">16:30</div>
              </div>
            </div>

          </motion.div>

          {/* Right Column: Clean Action Card with Reservar Cita Button */}
          <motion.div 
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="lg:col-span-5 relative"
          >
            <div className="bg-white border border-[#E5E1DA] rounded-3xl p-6 sm:p-8 flex flex-col items-center text-center shadow-xl shadow-[#F5EFE6]/60 relative">
              
              {/* Corner Sparkle Badge */}
              <div className="w-12 h-12 rounded-2xl bg-[#F5EFE6] text-[#C4A484] flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6" />
              </div>

              <h2 className="text-2xl sm:text-3xl font-serif font-normal text-[#2D2926] mb-2">
                Reserva tu Cita
              </h2>
              <p className="text-xs text-[#8C8376] mb-8 leading-relaxed max-w-xs">
                Selecciona tu servicio, profesional y horario preferido. Te confirmaremos inmediatamente vía WhatsApp.
              </p>

              <button
                onClick={() => openBooking()}
                className="w-full bg-[#2D2926] hover:bg-[#C4A484] text-white py-4 rounded-xl text-xs uppercase tracking-[0.25em] font-medium transition-all transform active:scale-[0.98] shadow-md flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4 text-[#C4A484]" />
                <span>Reservar Cita</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="mt-8 pt-4 border-t border-[#E5E1DA] flex items-center justify-center gap-2 w-full">
                <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12.012 2c-5.506 0-9.989 4.478-9.99 9.984a9.964 9.964 0 001.333 4.993L2 22l5.233-1.373a9.948 9.948 0 004.773 1.214c5.507 0 9.991-4.478 9.992-9.986 0-2.669-1.038-5.176-2.925-7.062a9.92 9.92 0 00-7.061-2.926zm0 1.662c2.226 0 4.32.867 5.897 2.443s2.443 3.671 2.444 5.895c-.001 4.59-3.738 8.324-8.329 8.324a8.293 8.293 0 01-4.236-1.157l-.304-.18-3.146.825.84-3.067-.197-.314a8.274 8.274 0 01-1.268-4.43c.001-4.589 3.74-8.324 8.329-8.324z"/>
                </svg>
                <p className="text-[10px] text-[#8C8376] uppercase tracking-wider font-medium">
                  Confirmación inmediata vía WhatsApp Business
                </p>
              </div>

            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
};
