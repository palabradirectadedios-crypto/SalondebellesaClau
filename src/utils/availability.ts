import { Appointment, DaySchedule, BlockedSlot, Service, Employee } from '../types';

export interface TimeSlotStatus {
  time: string; // HH:mm format, e.g. "09:00"
  available: boolean;
  reason?: string;
  isBooked?: boolean;
}

/**
 * Generate time slots for a given date based on schedule, existing appointments, and blocked slots
 */
export function calculateAvailableSlots(
  dateStr: string, // YYYY-MM-DD
  totalServiceDurationMinutes: number,
  schedule: DaySchedule[],
  existingAppointments: Appointment[],
  blockedSlots: BlockedSlot[],
  selectedServices: Service[] = [],
  employees: Employee[] = []
): { isDayOpen: boolean; dayMessage?: string; slots: TimeSlotStatus[] } {
  if (!dateStr) {
    return { isDayOpen: false, dayMessage: 'Por favor selecciona una fecha.', slots: [] };
  }

  // Parse date
  const [year, month, day] = dateStr.split('-').map(Number);
  const dateObj = new Date(year, month - 1, day);
  const dayOfWeek = dateObj.getDay(); // 0 (Sun) to 6 (Sat)

  // Find schedule rule for this day of week
  const dayRule = schedule.find((s) => s.dayOfWeek === dayOfWeek);

  if (!dayRule || !dayRule.isOpen) {
    return {
      isDayOpen: false,
      dayMessage: `El estudio no presta servicio los días ${dayRule?.dayName || 'seleccionados'}.`,
      slots: [],
    };
  }

  // Check if whole day is blocked by admin for ALL employees
  const wholeDayBlock = blockedSlots.find(
    (b) => b.date === dateStr && (!b.startTime || b.startTime === '') && (!b.employeeId || b.employeeId === '')
  );
  if (wholeDayBlock) {
    return {
      isDayOpen: false,
      dayMessage: `Día no disponible por agenda administrativa: ${wholeDayBlock.reason}`,
      slots: [],
    };
  }

  // Helper to convert HH:mm to minutes from midnight
  const timeToMinutes = (timeStr: string): number => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + m;
  };

  // Helper to format minutes to HH:mm
  const minutesToTime = (mins: number): string => {
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  const openMins = timeToMinutes(dayRule.openTime);
  const closeMins = timeToMinutes(dayRule.closeTime);
  const interval = 30; // 30-minute slot increments for flexibility

  // Get active appointments for this date (both approved and pending count as blocking)
  const dateAppointments = existingAppointments.filter(
    (apt) => apt.date === dateStr && apt.status !== 'rejected' && apt.status !== 'cancelled'
  );

  // Get specific time blocks for this date
  const dateSpecificBlocks = blockedSlots.filter(
    (b) => b.date === dateStr
  );

  // Check active employees
  const activeEmployees = employees.filter((e) => e.active);

  // Filter active employees capable of performing the selected services
  let capableEmployees: Employee[] = [];
  if (selectedServices.length > 0 && activeEmployees.length > 0) {
    // Primary match: employees who have ALL or ANY of the selected services in serviceIds
    capableEmployees = activeEmployees.filter((emp) =>
      selectedServices.some((srv) => emp.serviceIds && emp.serviceIds.includes(srv.id))
    );
  }

  // Fallback if no specific capable employee matches or no selectedServices provided
  if (capableEmployees.length === 0) {
    capableEmployees = activeEmployees.length > 0 ? activeEmployees : [];
  }

  // Check if selected date is TODAY to disable past hours
  const now = new Date();
  const todayStr = `${now.getFullYear()}-${(now.getMonth() + 1).toString().padStart(2, '0')}-${now.getDate().toString().padStart(2, '0')}`;
  const isToday = dateStr === todayStr;
  const currentMins = now.getHours() * 60 + now.getMinutes();

  const slots: TimeSlotStatus[] = [];

  for (let slotStart = openMins; slotStart + totalServiceDurationMinutes <= closeMins; slotStart += interval) {
    const slotStartStr = minutesToTime(slotStart);
    const slotEnd = slotStart + totalServiceDurationMinutes;

    // 1. Past time check for today
    if (isToday && slotStart <= currentMins + 30) {
      slots.push({
        time: slotStartStr,
        available: false,
        reason: 'Hora pasada',
      });
      continue;
    }

    // 1b. Maximum booking start time rule for specific services (e.g. tinte max 2pm, mechas max 10am, alisados max 11am)
    const restrictedService = selectedServices.find(
      (s) => s.maxBookingTime && timeToMinutes(slotStartStr) > timeToMinutes(s.maxBookingTime)
    );
    if (restrictedService && restrictedService.maxBookingTime) {
      const formattedMax = restrictedService.maxBookingTime;
      slots.push({
        time: slotStartStr,
        available: false,
        reason: `Hora límite superada (${restrictedService.name} debe agendarse a más tardar a las ${formattedMax})`,
      });
      continue;
    }

    // 2. Capacity Check: If we have active/capable employees, check if at least ONE capable employee is free
    if (capableEmployees.length > 0) {
      const freeEmployee = capableEmployees.find((emp) => {
        // Check if emp is blocked by admin
        const isBlocked = dateSpecificBlocks.some((b) => {
          if (b.employeeId && b.employeeId !== emp.id) return false;
          if (!b.startTime || !b.endTime) return true;
          const bStart = timeToMinutes(b.startTime);
          const bEnd = timeToMinutes(b.endTime);
          return slotStart < bEnd && slotEnd > bStart;
        });
        if (isBlocked) return false;

        // Check if emp is occupied by an appointment
        const isOccupied = dateAppointments.some((apt) => {
          const aptStart = timeToMinutes(apt.timeSlot);
          const aptEnd = aptStart + apt.totalDurationMinutes;
          const overlaps = slotStart < aptEnd && slotEnd > aptStart;
          if (!overlaps) return false;

          // If appointment explicitly specifies employeeId
          if (apt.employeeId) {
            return apt.employeeId === emp.id;
          }

          // If no employeeId specified, check if appointment services overlap with emp's service skill
          const aptServices = apt.serviceIds || [];
          const empOffersAptServices = aptServices.some((sId) => emp.serviceIds && emp.serviceIds.includes(sId));
          return empOffersAptServices;
        });

        return !isOccupied;
      });

      if (freeEmployee) {
        slots.push({
          time: slotStartStr,
          available: true,
        });
      } else {
        slots.push({
          time: slotStartStr,
          available: false,
          isBooked: true,
          reason: 'Profesional ocupada para este servicio a esta hora',
        });
      }
    } else {
      // General salon collision fallback (1 slot capacity)
      let collisionApt: Appointment | undefined;
      for (const apt of dateAppointments) {
        const aptStart = timeToMinutes(apt.timeSlot);
        const aptEnd = aptStart + apt.totalDurationMinutes;
        if (slotStart < aptEnd && slotEnd > aptStart) {
          collisionApt = apt;
          break;
        }
      }

      let collisionBlock = dateSpecificBlocks.find((b) => {
        if (!b.startTime || !b.endTime) return false;
        const bStart = timeToMinutes(b.startTime);
        const bEnd = timeToMinutes(b.endTime);
        return slotStart < bEnd && slotEnd > bStart;
      });

      if (collisionApt || collisionBlock) {
        slots.push({
          time: slotStartStr,
          available: false,
          isBooked: true,
          reason: collisionApt ? 'Horario reservado' : 'Horario bloqueado',
        });
      } else {
        slots.push({
          time: slotStartStr,
          available: true,
        });
      }
    }
  }

  return {
    isDayOpen: true,
    slots,
  };
}

/**
 * Helper to generate random 4-digit reference code
 */
export function generateReferenceCode(): string {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `CA-${num}`;
}
