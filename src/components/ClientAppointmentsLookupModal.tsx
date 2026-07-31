import React, { useState } from 'react';
import { useSalon } from '../context/SalonContext';
import { Appointment } from '../types';
import { Search, X, Calendar, CheckCircle2, AlertCircle, Clock3, Ban } from 'lucide-react';
import { motion } from 'motion/react';

export const ClientAppointmentsLookupModal: React.FC = () => {
  const { isLookupModalOpen, closeLookupModal, appointments } = useSalon();
  const [searchInput, setSearchInput] = useState('');
  const [searched, setSearched] = useState(false);
  const [results, setResults] = useState<Appointment[]>([]);

  if (!isLookupModalOpen) return null;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchInput.trim()) return;

    const queryClean = searchInput.trim().replace(/[^0-9a-zA-Z]/g, '').toLowerCase();

    const matches = appointments.filter((apt) => {
      const phoneClean = apt.clientWhatsapp.replace(/[^0-9]/g, '');
      const codeClean = apt.referenceCode.replace(/[^0-9a-zA-Z]/g, '').toLowerCase();
      return phoneClean.includes(queryClean) || codeClean.includes(queryClean);
    });

    setResults(matches);
    setSearched(true);
  };

  const getStatusBadge = (status: Appointment['status']) => {
    switch (status) {
      case 'approved':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Aprobada por Claudia</span>
          </span>
        );
      case 'pending':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-amber-800 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
            <Clock3 className="w-3.5 h-3.5" />
            <span>Pendiente de Confirmación</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-rose-800 bg-rose-50 border border-rose-200 px-2.5 py-1 rounded-full">
            <Ban className="w-3.5 h-3.5" />
            <span>No Disponible / Rechazada</span>
          </span>
        );
      case 'completed':
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-medium text-zinc-700 bg-zinc-100 border border-zinc-200 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Cita Atendida</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2926]/75 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.96 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className="relative w-full max-w-lg bg-white rounded-3xl border border-[#E5E1DA] shadow-2xl overflow-hidden text-[#2D2926]"
      >
        <div className="p-6 bg-[#FDFCFB] border-b border-[#E5E1DA] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Search className="w-5 h-5 text-[#C4A484]" />
            <h3 className="font-serif font-normal text-lg text-[#2D2926]">Consultar Estado de Mi Cita</h3>
          </div>
          <button onClick={closeLookupModal} className="p-2 text-[#8C8376] hover:text-[#2D2926]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <form onSubmit={handleSearch} className="space-y-3">
            <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold">
              Ingresa tu número de WhatsApp o Código de Reserva:
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Ej. 3001234567 o CA-8921"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                className="flex-1 bg-white border border-[#E5E1DA] rounded-xl px-4 py-2.5 text-xs text-[#2D2926] placeholder-[#8C8376]/50 focus:outline-none focus:border-[#C4A484]"
              />
              <button
                type="submit"
                className="bg-[#2D2926] hover:bg-[#C4A484] text-white font-medium px-4 py-2.5 rounded-xl text-xs uppercase tracking-widest transition-all"
              >
                Buscar
              </button>
            </div>
          </form>

          {searched && (
            <div className="space-y-4 max-h-72 overflow-y-auto">
              {results.length === 0 ? (
                <div className="text-center py-6 bg-[#FDFCFB] rounded-2xl border border-[#E5E1DA] space-y-1">
                  <AlertCircle className="w-6 h-6 text-[#C4A484] mx-auto" />
                  <p className="text-xs text-[#8C8376]">No encontramos citas registradas con esa información.</p>
                </div>
              ) : (
                results.map((apt) => (
                  <div
                    key={apt.id}
                    className="p-4 bg-[#FDFCFB] rounded-2xl border border-[#E5E1DA] space-y-3"
                  >
                    <div className="flex items-center justify-between border-b border-[#E5E1DA] pb-2">
                      <span className="font-mono text-xs font-bold text-[#2D2926]">
                        Cita #{apt.referenceCode}
                      </span>
                      {getStatusBadge(apt.status)}
                    </div>

                    <div className="text-xs space-y-1 text-[#4A443D]">
                      <p><strong className="text-[#8C8376]">Cliente:</strong> {apt.clientName}</p>
                      <p><strong className="text-[#8C8376]">Servicio(s):</strong> {apt.serviceNames.join(', ')}</p>
                      <p className="flex items-center gap-2 mt-1 font-mono text-[#2D2926]">
                        <Calendar className="w-3.5 h-3.5 text-[#C4A484]" />
                        <span>{apt.date} a las {apt.timeSlot} hrs</span>
                      </p>
                    </div>

                    {apt.rejectedReason && (
                      <p className="text-[11px] text-rose-800 bg-rose-50 p-2 rounded-lg border border-rose-200">
                        <strong>Nota:</strong> {apt.rejectedReason}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};
