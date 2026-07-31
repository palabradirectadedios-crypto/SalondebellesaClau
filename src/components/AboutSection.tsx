import React from 'react';
import { SALON_IMAGES } from '../data/initialData';
import { Award, Heart, Sparkles, CheckCircle2 } from 'lucide-react';

export const AboutSection: React.FC = () => {
  return (
    <section id="sobre-claudia" className="py-20 bg-[#F5EFE6]/50 text-[#2D2926] border-t border-[#E5E1DA] relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Portrait Image */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-sm lg:max-w-none">
              <div className="relative rounded-3xl overflow-hidden border border-[#E5E1DA] bg-white shadow-xl shadow-[#F5EFE6]">
                <img
                  src={SALON_IMAGES.claudia}
                  alt="Claudia Abdala - Master Stylist"
                  referrerPolicy="no-referrer"
                  className="w-full h-[420px] object-cover object-top"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#2D2926]/90 via-transparent to-transparent flex flex-col justify-end p-6">
                  <span className="font-serif text-2xl italic text-white font-normal">Claudia Abdala</span>
                  <p className="text-xs uppercase tracking-widest text-[#E5E1DA] font-light">Fundadora & Master Colorista</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bio text */}
          <div className="lg:col-span-7 space-y-6">
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#8C8376] font-semibold flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#C4A484]" />
              <span>Sobre Mí & Mi Filosofía</span>
            </p>

            <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light italic tracking-tight text-[#2D2926] leading-snug">
              "Mi misión es resaltar la belleza auténtica que habita en ti"
            </h2>

            <p className="text-sm sm:text-base text-[#4A443D] font-light leading-relaxed">
              Con más de 12 años de trayectoria profesional en la alta peluquería y estética,
              he dedicado mi vida a perfeccionar técnicas avanzadas de colorimetría, visajismo y cuidado orgánico.
              En <strong className="text-[#2D2926] font-semibold">Claudia Abdala Studio</strong> no solo recibes un servicio, vives una experiencia de relajación y transformación de autor.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-5 bg-white rounded-2xl border border-[#E5E1DA] space-y-1.5 shadow-sm">
                <div className="flex items-center gap-2 text-[#2D2926] font-serif text-lg font-normal">
                  <Award className="w-4 h-4 text-[#C4A484]" />
                  <span>Certificación Internacional</span>
                </div>
                <p className="text-xs text-[#8C8376] font-light">
                  Especialista en Balayage & Tricología capilar certificada en academias líderes.
                </p>
              </div>

              <div className="p-5 bg-white rounded-2xl border border-[#E5E1DA] space-y-1.5 shadow-sm">
                <div className="flex items-center gap-2 text-[#2D2926] font-serif text-lg font-normal">
                  <Heart className="w-4 h-4 text-[#C4A484]" />
                  <span>Diagnóstico Capilar Gratis</span>
                </div>
                <p className="text-xs text-[#8C8376] font-light">
                  Evaluamos la hebra y la porosidad de tu cabello antes de cualquier procedimiento.
                </p>
              </div>
            </div>

            <ul className="space-y-2 text-xs text-[#4A443D] pt-2">
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Uso exclusivo de productos veganos y orgánicos libres de crueldad animal.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Espacio privado y climatizado para tu mayor comodidad y tranquilidad.</span>
              </li>
              <li className="flex items-center gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Asesoría de cuidado posterior en casa y seguimiento por WhatsApp.</span>
              </li>
            </ul>
          </div>

        </div>
      </div>
    </section>
  );
};
