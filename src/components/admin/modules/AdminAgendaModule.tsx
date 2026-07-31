import React, { useState } from 'react';
import { useSalon } from '../../../context/SalonContext';
import { Calendar, Clock, UserCheck, Lock, Unlock, CheckCircle2, XCircle, Phone, Filter, ShieldAlert, Trash2, Pencil } from 'lucide-react';
import { Appointment } from '../../../types';
import { CompleteAppointmentModal } from '../CompleteAppointmentModal';
import { EditAppointmentPriceModal } from '../EditAppointmentPriceModal';

export const AdminAgendaModule: React.FC = () => {
  const {
    appointments, approveAppointment, rejectAppointment, completeAppointment, cancelAppointment, deleteAppointment,
    employees, blockedSlots, addBlockedSlot, removeBlockedSlot
  } = useSalon();

  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Modals for completing appointment & editing price
  const [completingApt, setCompletingApt] = useState<Appointment | null>(null);
  const [editingPriceApt, setEditingPriceApt] = useState<Appointment | null>(null);

  // Block slot modal form
  const [blockForm, setBlockForm] = useState({
    date: selectedDate,
    timeSlot: '12:00 PM',
    reason: 'Almuerzo / Descanso',
    employeeId: '',
  });

  const filteredApts = appointments.filter((a) => {
    if (selectedDate && a.date !== selectedDate) return false;
    if (selectedEmployeeId && a.employeeId !== selectedEmployeeId) return false;
    return true;
  });

  const handleAddBlock = (e: React.FormEvent) => {
    e.preventDefault();
    const empObj = employees.find((e) => e.id === blockForm.employeeId);
    addBlockedSlot({
      date: blockForm.date,
      timeSlot: blockForm.timeSlot,
      reason: blockForm.reason,
      employeeId: blockForm.employeeId || undefined,
      employeeName: empObj?.name,
    });
    setBlockForm({ date: selectedDate, timeSlot: '12:00 PM', reason: 'Almuerzo / Descanso', employeeId: '' });
  };

  return (
    <div className="space-y-6">
      {/* Filters Bar */}
      <div className="bg-white p-5 rounded-2xl border border-[#E5E1DA] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex flex-wrap items-center gap-3 text-xs w-full sm:w-auto">
          <div>
            <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Fecha</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-1.5 text-[#2D2926]"
            />
          </div>

          <div>
            <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Filtrar por Profesional</label>
            <select
              value={selectedEmployeeId}
              onChange={(e) => setSelectedEmployeeId(e.target.value)}
              className="bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-1.5 text-[#2D2926]"
            >
              <option value="">Todas las Profesionales</option>
              {employees.map((e) => (
                <option key={e.id} value={e.id}>{e.name} ({e.specialty})</option>
              ))}
            </select>
          </div>
        </div>

        <div className="text-right">
          <span className="text-[10px] text-[#8C8376] uppercase tracking-wider font-semibold block">Total Citas Agendadas</span>
          <span className="font-serif text-2xl font-bold text-[#2D2926]">{filteredApts.length} citas</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Appointments Schedule List */}
        <div className="lg:col-span-8 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
          <h4 className="font-serif text-base text-[#2D2926]">
            Agenda del Día ({selectedDate})
          </h4>

          {filteredApts.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#8C8376]">
              No hay citas programadas para esta fecha o profesional seleccionado.
            </div>
          ) : (
            <div className="space-y-3">
              {filteredApts.map((apt) => (
                <div key={apt.id} className="p-4 bg-[#FDFCFB] border border-[#E5E1DA] rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-[#2D2926] bg-[#F5EFE6] px-2 py-0.5 rounded">
                        {apt.timeSlot}
                      </span>
                      <span className="font-semibold text-sm text-[#2D2926]">{apt.clientName}</span>
                      <a
                        href={`https://wa.me/57${apt.clientWhatsapp}`}
                        target="_blank"
                        rel="noreferrer"
                        className="text-emerald-800 text-[11px] font-medium hover:underline flex items-center gap-0.5"
                      >
                        <Phone className="w-3 h-3" />
                        <span>{apt.clientWhatsapp}</span>
                      </a>
                    </div>

                    <p className="text-[11px] text-[#8C8376]">
                      Servicios: <strong className="text-[#2D2926]">{apt.serviceNames.join(', ')}</strong>
                    </p>

                    <div className="flex flex-wrap items-center gap-3 text-[10px] text-[#8C8376]">
                      <span>Profesional: <strong>{apt.employeeName || 'Por Asignar'}</strong></span>
                      <span>Duración: {apt.totalDurationMinutes} min</span>
                      <span className="flex items-center gap-1">
                        Total: <strong className="text-[#2D2926]">${(apt.totalPrice || 0).toLocaleString()}</strong>
                        <button
                          onClick={() => setEditingPriceApt(apt)}
                          className="p-0.5 text-[#8C8376] hover:text-[#C4A484] hover:bg-[#F5EFE6] rounded transition-colors"
                          title="Editar/definir precio"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                        {apt.totalPrice === 0 && (
                          <button
                            onClick={() => setEditingPriceApt(apt)}
                            className="text-[9px] bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.5 rounded font-sans transition-all"
                          >
                            💲 Definir Precio
                          </button>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-1 shrink-0">
                    {apt.status === 'pending' && (
                      <>
                        <button
                          onClick={() => approveAppointment(apt.id)}
                          className="bg-emerald-800 hover:bg-emerald-900 text-white px-3 py-1.5 rounded-xl text-[10px] font-semibold flex items-center gap-1 transition-all"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Aprobar</span>
                        </button>
                        <button
                          onClick={() => rejectAppointment(apt.id)}
                          className="bg-rose-800 hover:bg-rose-900 text-white px-3 py-1.5 rounded-xl text-[10px] font-semibold flex items-center gap-1 transition-all"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Rechazar</span>
                        </button>
                      </>
                    )}

                    {apt.status === 'approved' && (
                      <button
                        onClick={() => setCompletingApt(apt)}
                        className="bg-[#2D2926] hover:bg-[#C4A484] text-white px-3 py-1.5 rounded-xl text-[10px] font-semibold transition-all"
                      >
                        Marcar Atendida
                      </button>
                    )}

                    <span className={`text-[9px] px-2 py-0.5 rounded uppercase font-bold ${
                      apt.status === 'approved' ? 'bg-emerald-50 text-emerald-800' :
                      apt.status === 'completed' ? 'bg-blue-50 text-blue-800' :
                      apt.status === 'pending' ? 'bg-amber-50 text-amber-800' : 'bg-rose-50 text-rose-800'
                    }`}>
                      {apt.status}
                    </span>

                    {confirmDeleteId === apt.id ? (
                      <div className="flex items-center gap-1 ml-1">
                        <button
                          onClick={() => {
                            deleteAppointment(apt.id);
                            setConfirmDeleteId(null);
                          }}
                          className="text-[10px] bg-rose-600 text-white px-2 py-0.5 rounded font-medium hover:bg-rose-700"
                        >
                          Borrar
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="text-[10px] bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded"
                        >
                          X
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmDeleteId(apt.id)}
                        className="p-1 text-[#8C8376] hover:text-rose-600 hover:bg-rose-50 rounded transition-colors ml-1"
                        title="Eliminar Cita"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Block Time Slots Column */}
        <div className="lg:col-span-4 bg-white p-6 rounded-2xl border border-[#E5E1DA] space-y-4">
          <h4 className="font-serif text-base text-[#2D2926]">Bloquear Horario / Descanso</h4>

          <form onSubmit={handleAddBlock} className="space-y-3 text-xs">
            <div>
              <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Fecha a Bloquear</label>
              <input
                type="date"
                required
                value={blockForm.date}
                onChange={(e) => setBlockForm({ ...blockForm, date: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Hora / Slot</label>
              <input
                type="text"
                required
                placeholder="Ej: 1:00 PM"
                value={blockForm.timeSlot}
                onChange={(e) => setBlockForm({ ...blockForm, timeSlot: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase text-[#8C8376] font-semibold mb-1">Motivo Bloqueo</label>
              <input
                type="text"
                required
                placeholder="Almuerzo / Mantenimiento"
                value={blockForm.reason}
                onChange={(e) => setBlockForm({ ...blockForm, reason: e.target.value })}
                className="w-full bg-[#FDFCFB] border border-[#E5E1DA] rounded-xl px-3 py-2 text-[#2D2926]"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-rose-800 hover:bg-rose-900 text-white py-2.5 rounded-xl uppercase tracking-wider font-semibold text-[11px] flex items-center justify-center gap-2 transition-all"
            >
              <Lock className="w-4 h-4" />
              <span>Bloquear Espacio en Agenda</span>
            </button>
          </form>

          {/* Active Blocked Slots */}
          <div className="pt-4 border-t border-[#E5E1DA] space-y-2">
            <span className="text-[10px] uppercase font-semibold text-[#8C8376] block">Bloqueos Activos</span>
            {blockedSlots.map((b) => (
              <div key={b.id} className="p-2.5 bg-rose-50/60 border border-rose-100 rounded-xl flex items-center justify-between text-xs">
                <div>
                  <span className="font-semibold text-rose-900 block">{b.timeSlot} ({b.date})</span>
                  <span className="text-[10px] text-rose-700">{b.reason}</span>
                </div>
                <button
                  onClick={() => removeBlockedSlot(b.id)}
                  className="text-rose-700 hover:text-rose-900 p-1"
                >
                  <XCircle className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Complete Appointment & Edit Price Modals */}
      <CompleteAppointmentModal
        appointment={completingApt}
        onClose={() => setCompletingApt(null)}
      />

      <EditAppointmentPriceModal
        appointment={editingPriceApt}
        onClose={() => setEditingPriceApt(null)}
      />
    </div>
  );
};
