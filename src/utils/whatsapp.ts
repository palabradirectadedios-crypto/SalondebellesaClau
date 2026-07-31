import { Appointment, SalonInfo } from '../types';

/**
 * Format a phone number into a raw digits string suitable for wa.me links
 */
export function formatWhatsappRaw(phone: string): string {
  return phone.replace(/[^0-9]/g, '');
}

/**
 * Generate formatted confirmation message for WhatsApp when Claudia approves an appointment
 */
export function buildApprovalWhatsappMessage(appointment: Appointment, salonInfo: SalonInfo): string {
  const serviceList = appointment.serviceNames.join(', ');
  
  // Format price neatly
  const formattedPrice = new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    maximumFractionDigits: 0,
  }).format(appointment.totalPrice);

  // Parse YYYY-MM-DD into human readable Spanish date
  const [year, month, day] = appointment.date.split('-');
  const dateObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  
  const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const formattedDate = dateObj.toLocaleDateString('es-ES', options);
  // Capitalize first letter of weekday
  const capitalizedDate = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);

  return `✨ *¡Hola ${appointment.clientName}!* ✨

¡Excelentes noticias! Tu cita en *${salonInfo.name}* ha sido *APROBADA con éxito* 🎉

📌 *DATOS DE TU CITA:*
🔹 *Código:* ${appointment.referenceCode}
💇‍♀️ *Servicio:* ${serviceList}
📅 *Fecha:* ${capitalizedDate}
⏰ *Hora:* ${appointment.timeSlot} hrs
⏳ *Duración aprox.:* ${appointment.totalDurationMinutes} min
💵 *Valor:* ${formattedPrice}

📍 *UBICACIÓN:*
${salonInfo.address}, ${salonInfo.city}

Por favor responde a este mensaje para confirmarme que recibiste la información. ¡Te esperamos para darte la mejor atención y consentirte! 💕`;
}

/**
 * Generate formatted rejection message for WhatsApp with polite reschedule suggestion
 */
export function buildRejectionWhatsappMessage(appointment: Appointment, salonInfo: SalonInfo, reason?: string): string {
  const serviceList = appointment.serviceNames.join(', ');
  const reasonText = reason ? `\n*Motivo:* ${reason}` : '';

  return `🌸 *Hola ${appointment.clientName}*, te saludamos de *${salonInfo.name}*.

Respecto a tu solicitud de cita para el servicio *${serviceList}* en la fecha *${appointment.date}* a las *${appointment.timeSlot}*:${reasonText}

Lamentablemente en ese horario específico no contamos con disponibilidad. 💖

¿Te gustaría que agendemos en otro horario o fecha disponible? Respóndenos por este medio y con gusto te ayudaremos a encontrar el mejor espacio para ti. ✨`;
}

/**
 * Generate 24-hour reminder WhatsApp message
 */
export function buildReminderWhatsappMessage(appointment: Appointment, salonInfo: SalonInfo): string {
  const serviceList = appointment.serviceNames.join(', ');

  const [year, month, day] = appointment.date.split('-');
  const dateObj = new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  const options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' };
  const formattedDate = dateObj.toLocaleDateString('es-ES', options);

  return `⏰ *RECORDATORIO DE CITA - ${salonInfo.name}*

Hola *${appointment.clientName}*, te recordamos que tu cita está programada para:

📅 *Fecha:* ${formattedDate}
⏰ *Hora:* ${appointment.timeSlot} hrs
💇‍♀️ *Servicio:* ${serviceList}
📍 *Dirección:* ${salonInfo.address}

Si necesitas reprogramar o tienes alguna duda, por favor infórmanos con anticipación. ¡Nos vemos pronto! ✨`;
}

/**
 * Open WhatsApp directly with pre-filled message
 */
export function openWhatsappWeb(phone: string, text: string) {
  const rawNumber = formatWhatsappRaw(phone);
  const encodedText = encodeURIComponent(text);
  const url = `https://wa.me/${rawNumber}?text=${encodedText}`;
  window.open(url, '_blank', 'noopener,noreferrer');
}
