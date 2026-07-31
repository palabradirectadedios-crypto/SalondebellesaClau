import React, { useState } from 'react';
import { useSalon } from '../../context/SalonContext';
import { X, Plus } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export const ManualBookingModal: React.FC<Props> = ({ onClose }) => {
  const { services, createAppointment, approveAppointment, showToast } = useSalon();

  const [clientName, setClientName] = useState('');
  const [clientPhone, setClientPhone] = useState('');
  const [selectedServiceId, setSelectedServiceId] = useState(services[0]?.id || '');
  const [date, setDate] = useState(() => new Date().toISOString().split('T')[0]);
  const [timeSlot, setTimeSlot] = useState('10:00');
  const [notes, setNotes] = useState('Cita registrada directamente por el administrador.');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName || !clientPhone || !selectedServiceId || !date || !timeSlot) return;

    const foundService = services.find((s) => s.id === selectedServiceId);
    if (!foundService) return;

    const created = createAppointment({
      clientName,
      clientWhatsapp: clientPhone,
      services: [foundService],
      date,
      timeSlot,
      notes,
    });

    // Auto-approve manual admin appointments
    approveAppointment(created.id);
    showToast('Cita Manual Registrada', `Cita para ${clientName} guardada y aprobada automáticamente.`, 'success');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2D2926]/75 backdrop-blur-sm">
      <div className="relative w-full max-w-md bg-white rounded-3xl border border-[#E5E1DA] p-6 sm:p-8 space-y-6 text-[#2D2926]">
        <button onClick={onClose} className="absolute top-4 right-4 text-[#8C8376] hover:text-[#2D2926]">
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2">
          <Plus className="w-5 h-5 text-[#C4A484]" />
          <h3 className="font-serif font-normal text-lg text-[#2D2926]">Registrar Cita Manual</h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Nombre del Cliente *</label>
            <input
              type="text"
              required
              placeholder="Ej. Laura Restrepo"
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2.5 text-xs text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Teléfono / WhatsApp *</label>
            <input
              type="tel"
              required
              placeholder="573001234567"
              value={clientPhone}
              onChange={(e) => setClientPhone(e.target.value)}
              className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2.5 text-xs text-[#2D2926] font-mono focus:outline-none focus:border-[#C4A484]"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Servicio *</label>
            <select
              value={selectedServiceId}
              onChange={(e) => setSelectedServiceId(e.target.value)}
              className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2.5 text-xs text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
            >
              {services.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name} (${(s.price || 0).toLocaleString('es-CO')})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Fecha *</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-white border border-[#E5E1DA] rounded-xl px-2.5 py-2 text-xs text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Hora *</label>
              <input
                type="time"
                required
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full bg-white border border-[#E5E1DA] rounded-xl px-2.5 py-2 text-xs text-[#2D2926] font-mono focus:outline-none focus:border-[#C4A484]"
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Notas</label>
            <input
              type="text"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full bg-white border border-[#E5E1DA] rounded-xl px-3 py-2 text-xs text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-[#2D2926] hover:bg-[#C4A484] text-white font-medium text-[10px] uppercase tracking-widest rounded-xl transition-all shadow-sm mt-2"
          >
            Guardar y Aprobar Cita
          </button>
        </form>
      </div>
    </div>
  );
};
