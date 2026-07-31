import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { Clock, Sparkles, Calendar, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export const ServicesSection: React.FC = () => {
  const { services, openBooking } = useSalon();
  const [activeCategory, setActiveCategory] = useState<string>('todos');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = [
    { id: 'todos', label: 'Todos los Servicios' },
    { id: 'peluqueria', label: 'Peluquería & Color' },
    { id: 'unas', label: 'Uñas & Manicura' },
    { id: 'rostro', label: 'Rostro, Maquillaje & Cejas' },
    { id: 'paquetes', label: 'Paquetes Especiales' },
  ];

  const filteredServices = services.filter((service) => {
    const matchesCategory = activeCategory === 'todos' || service.category === activeCategory;
    const matchesSearch =
      service.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      service.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('es-CO', {
      style: 'currency',
      currency: 'COP',
      maximumFractionDigits: 0,
    }).format(price);
  };

  return (
    <section id="servicios" className="py-20 bg-[#FDFCFB] text-[#2D2926] border-t border-[#E5E1DA]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <p className="text-[10px] uppercase tracking-[0.3em] text-[#8C8376] font-semibold flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-[#C4A484]" />
            <span>Nuestra Carta de Servicios</span>
          </p>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-light italic tracking-tight text-[#2D2926]">
            Servicios Exclusivos & Tarifario
          </h2>

          <p className="text-[#4A443D] text-sm sm:text-base font-light max-w-xl mx-auto leading-relaxed">
            Tratamientos capilares de autor, técnicas de iluminación, estética de uñas y embellecimiento facial.
          </p>
        </div>

        {/* Filters & Search Bar */}
        <div className="mt-8 sm:mt-12 flex flex-col md:flex-row items-center justify-between gap-4">
          {/* Category Tabs - Horizontal touch scroll on mobile */}
          <div className="flex items-center overflow-x-auto w-full md:w-auto pb-2 md:pb-0 gap-2 scrollbar-none whitespace-nowrap">
            {categories.map((cat) => {
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-4 py-2.5 rounded-full text-[10px] sm:text-[11px] uppercase tracking-widest font-medium transition-all shrink-0 ${
                    isActive
                      ? 'bg-[#2D2926] text-white shadow-sm'
                      : 'bg-white text-[#8C8376] hover:text-[#2D2926] border border-[#E5E1DA]'
                  }`}
                >
                  {cat.label}
                </button>
              );
            })}
          </div>

          {/* Search Bar */}
          <div className="relative w-full md:w-72">
            <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C8376]" />
            <input
              type="text"
              placeholder="Buscar servicio..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-white border border-[#E5E1DA] rounded-full text-xs text-[#2D2926] placeholder-[#8C8376]/60 focus:outline-none focus:border-[#C4A484]"
            />
          </div>
        </div>

        {/* Services Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredServices.map((service) => (
              <motion.div
                key={service.id}
                layout
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.25 }}
                className="group relative flex flex-col justify-between bg-white rounded-2xl border border-[#E5E1DA] overflow-hidden hover:border-[#C4A484] hover:shadow-lg hover:shadow-[#F5EFE6]/70 transition-all duration-300"
              >
                <div>
                  {/* Card Image */}
                  {service.image && (
                    <div className="relative h-48 w-full overflow-hidden bg-[#F5EFE6]">
                      <img
                        src={service.image}
                        alt={service.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />

                      {/* Badges */}
                      {service.popular && (
                        <span className="absolute top-3 left-3 bg-[#C4A484] text-white text-[9px] uppercase tracking-widest font-semibold px-3 py-1 rounded-full shadow-sm">
                          ★ Destacado
                        </span>
                      )}
                    </div>
                  )}

                  <div className="p-6 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-serif text-2xl font-normal text-[#2D2926] group-hover:text-[#C4A484] transition-colors">
                        {service.name}
                      </h3>
                    </div>

                    <p className="text-xs text-[#4A443D] font-light leading-relaxed line-clamp-3">
                      {service.description}
                    </p>
                  </div>
                </div>

                {/* Footer details */}
                <div className="p-6 pt-0 mt-auto border-t border-[#E5E1DA] pt-4 flex items-center justify-between">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-[#8C8376] text-[11px] font-mono">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#C4A484]" />
                        <span>{service.durationMinutes} min</span>
                      </div>
                      {service.maxBookingTime && (
                        <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[10px] px-2 py-0.5 rounded-md font-sans">
                          Cita máx: {service.maxBookingTime}
                        </span>
                      )}
                    </div>
                    {!service.hidePrice && (
                      <p className="font-serif text-xl font-normal text-[#2D2926] mt-0.5">
                        {formatPrice(service.price)}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() => openBooking(service)}
                    className="flex items-center gap-1.5 bg-[#2D2926] hover:bg-[#C4A484] text-white px-4 py-2.5 rounded-xl text-[10px] uppercase tracking-[0.2em] font-medium transition-all shadow-sm"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Agendar</span>
                  </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredServices.length === 0 && (
          <div className="text-center py-12 bg-white rounded-2xl border border-[#E5E1DA]">
            <p className="text-[#8C8376] text-xs">No se encontraron servicios con ese criterio de búsqueda.</p>
          </div>
        )}

      </div>
    </section>
  );
};
