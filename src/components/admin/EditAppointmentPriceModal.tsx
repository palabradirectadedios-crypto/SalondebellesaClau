import React, { useState, useEffect } from 'react';
import { useSalon } from '../../context/SalonContext';
import { Appointment } from '../../types';
import { X, DollarSign, Check, Pencil } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  appointment: Appointment | null;
  onClose: () => void;
}

export const EditAppointmentPriceModal: React.FC<Props> = ({ appointment, onClose }) => {
  const { updateAppointmentPrice } = useSalon();
  const [priceInput, setPriceInput] = useState('0');

  useEffect(() => {
    if (appointment) {
      setPriceInput(appointment.totalPrice ? appointment.totalPrice.toString() : '0');
    }
  }, [appointment]);

  if (!appointment) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newPriceVal = parseFloat(priceInput) || 0;
    updateAppointmentPrice(appointment.id, newPriceVal);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2926]/75 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-sm bg-white rounded-3xl border border-[#E5E1DA] shadow-2xl overflow-hidden text-[#2D2926]"
      >
        <div className="p-5 bg-[#FDFCFB] border-b border-[#E5E1DA] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Pencil className="w-4 h-4 text-[#C4A484]" />
            <h3 className="font-serif font-semibold text-base text-[#2D2926]">Definir Valor del Servicio</h3>
          </div>
          <button onClick={onClose} className="p-1 text-[#8C8376] hover:text-[#2D2926]">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs">
          <div>
            <p className="text-xs text-[#8C8376] mb-2">
              Cita <strong className="text-[#2D2926]">#{appointment.referenceCode}</strong> ({appointment.clientName})
            </p>
            <p className="text-[11px] text-[#4A443D] mb-3">
              Servicio: <strong className="text-[#2D2926]">{appointment.serviceNames.join(', ')}</strong>
            </p>

            <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
              Precio del Servicio ($ COP)
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 text-[#C4A484] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                required
                min="0"
                step="1000"
                placeholder="Ej. 80000"
                value={priceInput}
                onChange={(e) => setPriceInput(e.target.value)}
                className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl pl-9 pr-3 py-2 text-base font-semibold font-mono text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 py-2 bg-[#F5EFE6] hover:bg-[#E5E1DA] text-[#2D2926] rounded-xl font-medium"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="w-2/3 py-2 bg-[#2D2926] hover:bg-[#C4A484] text-white font-semibold rounded-xl uppercase tracking-wider text-[11px] flex items-center justify-center gap-1 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>Guardar Precio</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
