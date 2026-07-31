import React, { useState, useEffect } from 'react';
import { useSalon } from '../../context/SalonContext';
import { Appointment } from '../../types';
import { X, CheckCircle2, DollarSign, CreditCard, UserCheck, Scissors } from 'lucide-react';
import { motion } from 'motion/react';

interface Props {
  appointment: Appointment | null;
  onClose: () => void;
}

export const CompleteAppointmentModal: React.FC<Props> = ({ appointment, onClose }) => {
  const { completeAppointment, employees } = useSalon();

  const [price, setPrice] = useState<string>('0');
  const [paymentMethod, setPaymentMethod] = useState<'efectivo' | 'transferencia' | 'tarjeta' | 'credito'>('efectivo');
  const [employeeId, setEmployeeId] = useState<string>('');

  useEffect(() => {
    if (appointment) {
      setPrice(appointment.totalPrice ? appointment.totalPrice.toString() : '0');
      setEmployeeId(appointment.employeeId || employees[0]?.id || '');
    }
  }, [appointment, employees]);

  if (!appointment) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalPriceVal = parseFloat(price) || 0;
    completeAppointment(appointment.id, {
      customPrice: finalPriceVal,
      paymentMethod,
      employeeId,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2926]/75 backdrop-blur-sm">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="relative w-full max-w-md bg-white rounded-3xl border border-[#E5E1DA] shadow-2xl overflow-hidden text-[#2D2926]"
      >
        {/* Header */}
        <div className="p-5 bg-[#FDFCFB] border-b border-[#E5E1DA] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-purple-100 text-purple-900 rounded-xl">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-semibold text-lg text-[#2D2926]">Finalizar Cita & Contabilidad</h3>
              <p className="text-xs text-[#8C8376]">Cita #{appointment.referenceCode} - {appointment.clientName}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 text-[#8C8376] hover:text-[#2D2926] rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {/* Summary Banner */}
          <div className="bg-[#F5EFE6] p-3.5 rounded-2xl border border-[#E5E1DA] space-y-1">
            <div className="flex justify-between items-center font-medium">
              <span className="text-[#8C8376] uppercase tracking-wider text-[10px]">Servicio(s)</span>
              <span className="text-[#2D2926] font-semibold">{appointment.serviceNames.join(', ')}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[#8C8376] uppercase tracking-wider text-[10px]">Fecha & Hora</span>
              <span className="text-[#2D2926] font-mono">{appointment.date} @ {appointment.timeSlot}</span>
            </div>
          </div>

          {/* Price Input */}
          <div>
            <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
              Valor Final a Cobrar ($ COP) *
            </label>
            <div className="relative">
              <DollarSign className="w-4 h-4 text-[#C4A484] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="number"
                required
                min="0"
                step="1000"
                placeholder="Ej. 120000"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl pl-9 pr-3 py-2.5 text-base font-semibold font-mono text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
              />
            </div>
            {appointment.totalPrice === 0 && (
              <p className="text-[10px] text-amber-800 mt-1 font-medium">
                💡 Este servicio no tenía precio fijo al agendar. Ingresa aquí el valor acordado.
              </p>
            )}
          </div>

          {/* Payment Method */}
          <div>
            <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
              Método de Pago *
            </label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('efectivo')}
                className={`p-2.5 rounded-xl border text-left font-medium transition-all flex items-center gap-2 ${
                  paymentMethod === 'efectivo'
                    ? 'bg-[#2D2926] text-white border-[#2D2926]'
                    : 'bg-[#FDFCFB] text-[#2D2926] border-[#E5E1DA] hover:bg-[#F5EFE6]'
                }`}
              >
                <span>💵 Efectivo</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('transferencia')}
                className={`p-2.5 rounded-xl border text-left font-medium transition-all flex items-center gap-2 ${
                  paymentMethod === 'transferencia'
                    ? 'bg-[#2D2926] text-white border-[#2D2926]'
                    : 'bg-[#FDFCFB] text-[#2D2926] border-[#E5E1DA] hover:bg-[#F5EFE6]'
                }`}
              >
                <span>📱 Nequi / Transf.</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('tarjeta')}
                className={`p-2.5 rounded-xl border text-left font-medium transition-all flex items-center gap-2 ${
                  paymentMethod === 'tarjeta'
                    ? 'bg-[#2D2926] text-white border-[#2D2926]'
                    : 'bg-[#FDFCFB] text-[#2D2926] border-[#E5E1DA] hover:bg-[#F5EFE6]'
                }`}
              >
                <span>💳 Tarjeta</span>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('credito')}
                className={`p-2.5 rounded-xl border text-left font-medium transition-all flex items-center gap-2 ${
                  paymentMethod === 'credito'
                    ? 'bg-[#2D2926] text-white border-[#2D2926]'
                    : 'bg-[#FDFCFB] text-[#2D2926] border-[#E5E1DA] hover:bg-[#F5EFE6]'
                }`}
              >
                <span>📝 Por Cobrar (Fiado)</span>
              </button>
            </div>
          </div>

          {/* Assigned Employee */}
          <div>
            <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">
              Atendido por (Profesional)
            </label>
            <select
              value={employeeId}
              onChange={(e) => setEmployeeId(e.target.value)}
              className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-xs text-[#2D2926]"
            >
              <option value="">Seleccionar Profesional...</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.name} ({e.specialty})</option>
              ))}
            </select>
          </div>

          {/* Actions */}
          <div className="pt-3 flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/3 py-2.5 bg-[#F5EFE6] hover:bg-[#E5E1DA] text-[#2D2926] rounded-xl font-medium transition-all"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="w-2/3 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-semibold rounded-xl uppercase tracking-wider text-[11px] flex items-center justify-center gap-1.5 shadow-xs transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Cargar a Contabilidad</span>
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
