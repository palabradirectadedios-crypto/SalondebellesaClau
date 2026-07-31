import React, { useState, useEffect } from 'react';
import { useSalon } from '../context/SalonContext';
import { Service, Appointment } from '../types';
import { calculateAvailableSlots } from '../utils/availability';
import { openWhatsappWeb } from '../utils/whatsapp';
import { X, Calendar, Check, Sparkles, CheckCircle2, AlertCircle, MessageSquare, ArrowRight, ArrowLeft } from 'lucide-react';
import confetti from 'canvas-confetti';
import { motion } from 'motion/react';

export const BookingModal: React.FC = () => {
  const {
    isBookingModalOpen,
    closeBooking,
    selectedServiceForBooking,
    services,
    schedule,
    appointments,
    blockedSlots,
    employees,
    createAppointment,
    salonInfo,
  } = useSalon();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Selected Services
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  
  // Date & Slot
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [selectedSlot, setSelectedSlot] = useState<string>('');

  // Client Details
  const [clientName, setClientName] = useState<string>('');
  const [phonePrefix, setPhonePrefix] = useState<string>('+57');
  const [clientPhone, setClientPhone] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  // Created appointment result
  const [createdAppointment, setCreatedAppointment] = useState<Appointment | null>(null);

  // Initialize selected service if passed from context
  useEffect(() => {
    if (selectedServiceForBooking) {
      setSelectedServices([selectedServiceForBooking]);
    } else {
      setSelectedServices([]);
    }
    setStep(1);
    setSelectedSlot('');
    setCreatedAppointment(null);
  }, [selectedServiceForBooking, isBookingModalOpen]);

  if (!isBookingModalOpen) return null;

  const totalDuration = selectedServices.reduce((acc, s) => acc + s.durationMinutes, 0);
  const totalPrice = selectedServices.reduce((acc, s) => acc + s.price, 0);

  // Calculate available slots dynamically
  const availability = calculateAvailableSlots(
    selectedDate,
    totalDuration || 60,
    schedule,
    appointments,
    blockedSlots,
    selectedServices,
    employees
  );

  const toggleServiceSelection = (service: Service) => {
    const exists = selectedServices.some((s) => s.id === service.id);
    if (exists) {
      setSelectedServices(selectedServices.filter((s) => s.id !== service.id));
    } else {
      setSelectedServices([...selectedServices, service]);
    }
    setSelectedSlot(''); // Reset selected time slot on service change
  };

  const handleCreateBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !clientPhone.trim() || !selectedDate || !selectedSlot) return;

    const fullPhone = `${phonePrefix}${clientPhone.replace(/[^0-9]/g, '')}`;

    const newApt = createAppointment({
      clientName,
      clientWhatsapp: fullPhone,
      services: selectedServices,
      date: selectedDate,
      timeSlot: selectedSlot,
      notes,
    });

    setCreatedAppointment(newApt);
    setStep(4);

    // Trigger celebratory confetti
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
      });
    } catch (e) {
      // Ignore if fails
    }
  };

  const handleWhatsappDirectNotify = () => {
    if (!createdAppointment) return;
    const msg = `¡Hola Claudia! Acabo de solicitar la cita *#${createdAppointment.referenceCode}* en la página web para el servicio *${createdAppointment.serviceNames.join(', ')}* el día *${createdAppointment.date}* a las *${createdAppointment.timeSlot}*. Quedo pendiente de tu confirmación. ¡Muchas gracias! ✨`;
    openWhatsappWeb(salonInfo.whatsappNumber, msg);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#2D2926]/75 backdrop-blur-sm overflow-y-auto">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96, y: 10 }}
        className="relative w-full max-w-2xl bg-white rounded-3xl border border-[#E5E1DA] shadow-2xl overflow-hidden my-auto sm:my-8 text-[#2D2926]"
      >
        {/* Header */}
        <div className="p-4 sm:p-6 bg-[#FDFCFB] border-b border-[#E5E1DA] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 sm:p-2.5 bg-[#F5EFE6] text-[#C4A484] rounded-2xl shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-serif font-normal text-lg sm:text-xl text-[#2D2926] leading-tight">Agendar Cita en Claudia Abdala</h3>
              <p className="text-[10px] sm:text-[11px] uppercase tracking-wider text-[#8C8376] mt-0.5">Paso {step} de 4 — {step === 1 ? 'Servicios' : step === 2 ? 'Fecha y Hora' : step === 3 ? 'Tus Datos' : 'Confirmación'}</p>
            </div>
          </div>

          <button
            onClick={closeBooking}
            className="p-2 text-[#8C8376] hover:text-[#2D2926] rounded-full hover:bg-[#F5EFE6] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="h-1 bg-[#F5EFE6] w-full">
          <div
            className="h-full bg-[#2D2926] transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>

        <div className="p-4 sm:p-8 space-y-6 max-h-[80vh] overflow-y-auto">
          
          {/* STEP 1: SELECT SERVICE(S) */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <h4 className="font-serif font-normal text-lg text-[#2D2926]">1. Selecciona los servicios deseados</h4>
                <p className="text-xs text-[#8C8376] mt-0.5">Puedes marcar más de un servicio para realizarlos en la misma visita.</p>
              </div>

              <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                {services.map((service) => {
                  const isSelected = selectedServices.some((s) => s.id === service.id);
                  return (
                    <div
                      key={service.id}
                      onClick={() => toggleServiceSelection(service)}
                      className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-center justify-between gap-4 ${
                        isSelected
                          ? 'bg-[#F5EFE6] border-[#C4A484] shadow-sm'
                          : 'bg-white border-[#E5E1DA] hover:border-[#C4A484]/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`w-6 h-6 rounded-lg flex items-center justify-center border transition-all ${
                            isSelected
                              ? 'bg-[#2D2926] text-white border-[#2D2926]'
                              : 'border-[#E5E1DA] bg-white'
                          }`}
                        >
                          {isSelected && <Check className="w-3.5 h-3.5 font-bold" />}
                        </div>

                        <div>
                          <p className="font-serif font-normal text-base text-[#2D2926]">{service.name}</p>
                          <p className="text-[11px] text-[#8C8376] flex flex-wrap items-center gap-2">
                            <span>⏱ {service.durationMinutes} min</span>
                            {service.maxBookingTime && (
                              <span className="bg-amber-50 text-amber-800 border border-amber-200 text-[10px] px-1.5 py-0.5 rounded">
                                Agendar máximo hasta las {service.maxBookingTime}
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      {!service.hidePrice && (
                        <span className="font-serif font-normal text-base text-[#2D2926]">
                          ${(service.price || 0).toLocaleString('es-CO')}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Summary Bottom */}
              <div className="p-4 bg-[#FDFCFB] rounded-2xl border border-[#E5E1DA] flex items-center justify-between text-xs">
                <div>
                  <span className="text-[#8C8376]">Seleccionados: </span>
                  <span className="font-medium text-[#2D2926]">{selectedServices.length} servicio(s)</span>
                  <p className="text-[11px] text-[#8C8376]">Duración estimada: {totalDuration} min</p>
                </div>
                <div className="text-right">
                  <span className="text-[#8C8376] block text-[11px] uppercase tracking-wider">Total Estimado</span>
                  <span className="font-serif text-lg font-normal text-[#2D2926]">
                    {selectedServices.some(s => s.hidePrice)
                      ? (totalPrice > 0 ? `$${(totalPrice || 0).toLocaleString('es-CO')} + Cotizar` : 'Por cotizar en salón')
                      : `$${(totalPrice || 0).toLocaleString('es-CO')}`}
                  </span>
                </div>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={() => setStep(2)}
                  disabled={selectedServices.length === 0}
                  className="bg-[#2D2926] hover:bg-[#C4A484] text-white px-6 py-3 rounded-xl font-medium text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 transition-all disabled:opacity-50 shadow-sm"
                >
                  <span>Continuar a Fecha y Hora</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: SELECT DATE & TIME SLOT */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h4 className="font-serif font-normal text-lg text-[#2D2926]">2. Elige la fecha y hora disponible</h4>
                <p className="text-xs text-[#8C8376] mt-0.5">Disponibilidad calculada en tiempo real según agenda.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1.5">Selecciona Fecha</label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => {
                      setSelectedDate(e.target.value);
                      setSelectedSlot('');
                    }}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full bg-white border border-[#E5E1DA] rounded-xl px-4 py-2.5 text-xs text-[#2D2926] focus:outline-none focus:border-[#C4A484]"
                  />
                </div>

                <div className="p-3 bg-[#FDFCFB] rounded-xl border border-[#E5E1DA] flex flex-col justify-center">
                  <span className="text-[10px] uppercase tracking-wider text-[#8C8376]">Resumen de Servicios</span>
                  <p className="font-medium text-xs text-[#2D2926] line-clamp-1 mt-0.5">
                    {selectedServices.map((s) => s.name).join(' + ')}
                  </p>
                  <p className="text-[11px] font-mono text-[#8C8376]">⏱ Duración: {totalDuration} min</p>
                </div>
              </div>

              {/* Availability Slots Grid */}
              <div className="space-y-3">
                <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold">
                  Horarios Disponibles para {selectedDate}:
                </label>

                {!availability.isDayOpen ? (
                  <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-center space-y-1">
                    <AlertCircle className="w-5 h-5 text-rose-600 mx-auto" />
                    <p className="text-xs font-medium text-rose-800">{availability.dayMessage}</p>
                    <p className="text-[11px] text-rose-600">Por favor intenta seleccionando otra fecha en el calendario arriba.</p>
                  </div>
                ) : availability.slots.length === 0 ? (
                  <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl text-center text-xs text-amber-800">
                    No hay cupos disponibles con la duración requerida ({totalDuration} min) para esta fecha. Intenta con otra fecha.
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-56 overflow-y-auto p-1">
                    {availability.slots.map((slot, idx) => {
                      const isSelected = selectedSlot === slot.time;
                      return (
                        <button
                          key={idx}
                          disabled={!slot.available}
                          onClick={() => setSelectedSlot(slot.time)}
                          className={`py-2.5 px-3 rounded-xl text-xs font-mono transition-all text-center flex flex-col items-center justify-center ${
                            isSelected
                              ? 'bg-[#2D2926] text-white font-medium shadow-md'
                              : slot.available
                              ? 'bg-white text-[#2D2926] border border-[#E5E1DA] hover:border-[#C4A484] hover:bg-[#F5EFE6]'
                              : 'bg-zinc-100 text-zinc-400 border border-zinc-200 line-through cursor-not-allowed'
                          }`}
                        >
                          <span>{slot.time} hrs</span>
                          <span className="text-[9px] font-sans font-normal opacity-70">
                            {slot.available ? 'Disponible' : 'Ocupado'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  onClick={() => setStep(1)}
                  className="text-xs font-medium text-[#8C8376] hover:text-[#2D2926] flex items-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver a Servicios</span>
                </button>

                <button
                  onClick={() => setStep(3)}
                  disabled={!selectedSlot}
                  className="bg-[#2D2926] hover:bg-[#C4A484] text-white px-6 py-3 rounded-xl font-medium text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 transition-all disabled:opacity-50 shadow-sm"
                >
                  <span>Siguiente: Tus Datos</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* STEP 3: CLIENT DETAILS */}
          {step === 3 && (
            <form onSubmit={handleCreateBooking} className="space-y-6">
              <div>
                <h4 className="font-serif font-normal text-lg text-[#2D2926]">3. Datos de Contacto para Confirmación</h4>
                <p className="text-xs text-[#8C8376] mt-0.5">
                  Tu número de WhatsApp es fundamental para enviarte la confirmación e información previa.
                </p>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Tu Nombre Completo *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ej. María Paula Ramírez"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    className="w-full bg-white border border-[#E5E1DA] rounded-xl px-4 py-2.5 text-xs text-[#2D2926] placeholder-[#8C8376]/50 focus:outline-none focus:border-[#C4A484]"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Número de WhatsApp *</label>
                  <div className="flex gap-2">
                    <select
                      value={phonePrefix}
                      onChange={(e) => setPhonePrefix(e.target.value)}
                      className="bg-white border border-[#E5E1DA] rounded-xl px-3 py-2.5 text-xs text-[#2D2926] font-mono focus:outline-none"
                    >
                      <option value="+57">🇨🇴 +57 (Colombia)</option>
                      <option value="+1">🇺🇸 +1 (USA/Canadá)</option>
                      <option value="+52">🇲🇽 +52 (México)</option>
                      <option value="+34">🇪🇸 +34 (España)</option>
                      <option value="+54">🇦🇷 +54 (Argentina)</option>
                      <option value="+56">🇨🇱 +56 (Chile)</option>
                      <option value="+51">🇵🇪 +51 (Perú)</option>
                    </select>
                    <input
                      type="tel"
                      required
                      placeholder="300 123 4567"
                      value={clientPhone}
                      onChange={(e) => setClientPhone(e.target.value)}
                      className="flex-1 bg-white border border-[#E5E1DA] rounded-xl px-4 py-2.5 text-xs text-[#2D2926] font-mono placeholder-[#8C8376]/50 focus:outline-none focus:border-[#C4A484]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] uppercase tracking-widest text-[#8C8376] font-semibold mb-1">Comentarios / Especificaciones (Opcional)</label>
                  <textarea
                    rows={2}
                    placeholder="Ej. Tengo preferencia por la mañana..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-white border border-[#E5E1DA] rounded-xl px-4 py-2 text-xs text-[#2D2926] placeholder-[#8C8376]/50 focus:outline-none focus:border-[#C4A484] resize-none"
                  />
                </div>
              </div>

              {/* Review box */}
              <div className="p-4 bg-[#FDFCFB] rounded-2xl border border-[#E5E1DA] space-y-2 text-xs">
                <p className="font-semibold text-[#2D2926] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span>Resumen de Reserva</span>
                </p>
                <div className="grid grid-cols-2 gap-2 text-[#4A443D]">
                  <div>
                    <span className="text-[11px] text-[#8C8376] block">Servicios:</span>
                    <span className="font-medium text-[#2D2926]">{selectedServices.map((s) => s.name).join(', ')}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-[#8C8376] block">Fecha & Hora:</span>
                    <span className="font-medium text-[#2D2926]">{selectedDate} a las {selectedSlot} hrs</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="text-xs font-medium text-[#8C8376] hover:text-[#2D2926] flex items-center gap-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver a Hora</span>
                </button>

                <button
                  type="submit"
                  className="bg-[#2D2926] hover:bg-[#C4A484] text-white px-8 py-3.5 rounded-xl font-medium text-[10px] uppercase tracking-[0.2em] flex items-center gap-2 shadow-md transition-all active:scale-[0.98]"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Confirmar y Enviar Solicitud</span>
                </button>
              </div>
            </form>
          )}

          {/* STEP 4: SUCCESS CONFIRMATION */}
          {step === 4 && createdAppointment && (
            <div className="text-center space-y-6 py-4">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-200 flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-2">
                <span className="text-[10px] font-mono font-bold text-[#2D2926] uppercase tracking-widest bg-[#F5EFE6] px-3.5 py-1 rounded-full border border-[#E5E1DA]">
                  Cita Solicitada #{createdAppointment.referenceCode}
                </span>

                <h4 className="font-serif font-normal text-3xl text-[#2D2926]">¡Gracias, {createdAppointment.clientName}!</h4>
                
                <p className="text-xs sm:text-sm text-[#4A443D] max-w-md mx-auto font-light leading-relaxed">
                  Tu solicitud fue registrada con éxito. La cita está en estado <strong className="text-[#2D2926]">Pendiente de Confirmación</strong>.
                  Claudia revisará la agenda y te enviará un mensaje por WhatsApp.
                </p>
              </div>

              {/* Receipt details */}
              <div className="p-5 bg-[#FDFCFB] rounded-2xl border border-[#E5E1DA] max-w-md mx-auto text-left space-y-3 text-xs">
                <div className="flex justify-between border-b border-[#E5E1DA] pb-2">
                  <span className="text-[#8C8376]">Servicio:</span>
                  <span className="font-medium text-[#2D2926] text-right">{createdAppointment.serviceNames.join(', ')}</span>
                </div>
                <div className="flex justify-between border-b border-[#E5E1DA] pb-2">
                  <span className="text-[#8C8376]">Fecha solicitada:</span>
                  <span className="font-mono text-[#2D2926]">{createdAppointment.date}</span>
                </div>
                <div className="flex justify-between border-b border-[#E5E1DA] pb-2">
                  <span className="text-[#8C8376]">Hora:</span>
                  <span className="font-mono text-[#2D2926]">{createdAppointment.timeSlot} hrs</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#8C8376]">WhatsApp informado:</span>
                  <span className="font-mono text-emerald-700">{createdAppointment.clientWhatsapp}</span>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-center">
                <button
                  onClick={closeBooking}
                  className="w-full sm:w-auto bg-[#2D2926] hover:bg-[#C4A484] text-white font-medium text-[10px] uppercase tracking-[0.2em] px-10 py-3.5 rounded-xl transition-all shadow-sm"
                >
                  Cerrar
                </button>
              </div>
            </div>
          )}

        </div>
      </motion.div>
    </div>
  );
};
