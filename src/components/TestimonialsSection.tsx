import React from 'react';
import { Star, Quote } from 'lucide-react';

export const TestimonialsSection: React.FC = () => {
  const reviews = [
    {
      name: 'Andrea Morales',
      service: 'Balayage Caramelo',
      comment: 'Claudia es un amor y una profesional increíble. Tenía mucho miedo de dañarme el cabello con decoloración, pero su diagnóstico y técnica dejaron mi cabello suave, brillante y con un color soñado. ¡100% recomendada!',
      rating: 5,
      date: 'Hace 3 días',
    },
    {
      name: 'Valentina López',
      service: 'Manicura Semipermanente & Pedicura',
      comment: 'El agendamiento en la página fue súper rápido y la atención por WhatsApp excelente. Llegué al estudio y no tuve que esperar nada. El trabajo en mis uñas duró intacto casi un mes. ¡Volveré siempre!',
      rating: 5,
      date: 'Hace 1 semana',
    },
    {
      name: 'Camila Saldarriaga',
      service: 'Paquete Novia Glamour',
      comment: 'Claudia atendió mi peinado y maquillaje de boda. Todo el mundo en la fiesta elogió lo radiante y natural que lucía. Además el peinado resistió toda la noche de baile.',
      rating: 5,
      date: 'Hace 2 semanas',
    },
  ];

  return (
    <section id="opiniones" className="py-20 bg-[#F5EFE6]/40 text-[#2D2926] border-t border-[#E5E1DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#8C8376] font-semibold">
            Experiencias Reales
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light italic tracking-tight text-[#2D2926]">
            Lo que dicen nuestras clientas
          </h2>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev, idx) => (
            <div
              key={idx}
              className="bg-white p-8 rounded-2xl border border-[#E5E1DA] flex flex-col justify-between relative space-y-6 shadow-sm hover:shadow-md transition-all"
            >
              <Quote className="w-8 h-8 text-[#C4A484]/20 absolute top-6 right-6" />

              <div className="space-y-4">
                <div className="flex text-[#C4A484]">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-current" />
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-[#4A443D] font-light leading-relaxed italic">
                  "{rev.comment}"
                </p>
              </div>

              <div className="pt-4 border-t border-[#E5E1DA] flex items-center justify-between">
                <div>
                  <p className="font-serif font-normal text-base text-[#2D2926]">{rev.name}</p>
                  <p className="text-[11px] text-[#8C8376] uppercase tracking-wider">{rev.service}</p>
                </div>
                <span className="text-[10px] font-mono text-[#8C8376]">{rev.date}</span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
