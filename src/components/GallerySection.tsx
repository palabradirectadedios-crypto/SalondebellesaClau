import React, { useState } from 'react';
import { Sparkles, ZoomIn, X } from 'lucide-react';

export const GallerySection: React.FC = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const galleryItems = [
    {
      url: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&q=80&w=800',
      title: 'Balayage Caramelo & Iluminación',
      category: 'Peluquería',
    },
    {
      url: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=800',
      title: 'Tratamiento de Reconstrucción Capilar',
      category: 'Peluquería',
    },
    {
      url: 'https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&q=80&w=800',
      title: 'Manicura Semipermanente French Gloss',
      category: 'Uñas',
    },
    {
      url: 'https://images.unsplash.com/photo-1519014816548-bf5fe059798b?auto=format&fit=crop&q=80&w=800',
      title: 'Pedicura Spa & Masaje Relajante',
      category: 'Uñas',
    },
    {
      url: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?auto=format&fit=crop&q=80&w=800',
      title: 'Maquillaje de Novia & Eventos Social',
      category: 'Rostro',
    },
    {
      url: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800',
      title: 'Corte Bob Estilizado & Cepillado',
      category: 'Peluquería',
    },
  ];

  return (
    <section id="galeria" className="py-20 bg-[#FDFCFB] text-[#2D2926] border-t border-[#E5E1DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#8C8376] font-semibold flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#C4A484]" />
            <span>Portafolio de Resultados</span>
          </p>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light italic tracking-tight text-[#2D2926]">
            Galería de Transformaciones
          </h2>

          <p className="text-[#4A443D] text-xs sm:text-sm font-light">
            Resultados reales de nuestras clientas consentidas en el estudio.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {galleryItems.map((item, idx) => (
            <div
              key={idx}
              onClick={() => setSelectedImage(item.url)}
              className="group relative h-72 rounded-2xl overflow-hidden border border-[#E5E1DA] bg-[#F5EFE6] cursor-pointer hover:border-[#C4A484] shadow-sm hover:shadow-md transition-all duration-300"
            >
              <img
                src={item.url}
                alt={item.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#2D2926]/80 via-black/20 to-transparent opacity-80 group-hover:opacity-90 transition-opacity" />

              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between">
                <div>
                  <span className="text-[9px] font-semibold text-white uppercase tracking-widest bg-[#2D2926]/80 backdrop-blur-sm px-2.5 py-1 rounded-md border border-white/10">
                    {item.category}
                  </span>
                  <h3 className="font-serif font-normal text-base text-white mt-1.5 leading-snug">
                    {item.title}
                  </h3>
                </div>

                <div className="p-2 rounded-full bg-white text-[#2D2926] opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                  <ZoomIn className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>

      </div>

      {/* Lightbox Modal */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 z-50 bg-[#2D2926]/90 backdrop-blur-md p-4 flex items-center justify-center cursor-pointer"
        >
          <div className="relative max-w-4xl max-h-[90vh] rounded-2xl overflow-hidden border border-[#E5E1DA] bg-white p-2">
            <button
              onClick={() => setSelectedImage(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-[#2D2926] text-white hover:bg-[#C4A484] transition-colors z-10"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={selectedImage}
              alt="Ampliada"
              referrerPolicy="no-referrer"
              className="max-w-full max-h-[85vh] object-contain rounded-xl"
            />
          </div>
        </div>
      )}
    </section>
  );
};
