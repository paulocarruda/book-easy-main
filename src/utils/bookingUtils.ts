import { WeeklySchedule, DaySchedule, BlockedDate, Service, Professional } from "@/types/booking";
import { format, getDay, parse, addMinutes, isBefore, isAfter, startOfDay, isSameDay } from "date-fns";

/**
 * Gera os horários disponíveis para um dia específico
 * Considera: horário do estabelecimento, horário do profissional, duração do serviço,
 * datas bloqueadas e agendamentos existentes
 */
export function generateAvailableSlots(
  date: Date,
  establishmentSchedule: WeeklySchedule,
  blockedDates: BlockedDate[],
  professional: Professional,
  service: Service,
  existingAppointments: { date: string; time: string; professionalId: string; duration: number }[],
  slotInterval: number = 30 // Intervalo entre slots em minutos
): string[] {
  const dayOfWeek = getDay(date);
  const dateString = format(date, "yyyy-MM-dd");
  const today = startOfDay(new Date());
  const now = new Date();

  // Verificar se a data é no passado
  if (isBefore(startOfDay(date), today)) {
    return [];
  }

  // Verificar se a data está bloqueada (dia todo)
  const blockedDate = blockedDates.find(
    (bd) => bd.date === dateString && bd.allDay
  );
  if (blockedDate) {
    return [];
  }

  // Obter horário do estabelecimento para o dia
  const establishmentDaySchedule = establishmentSchedule[dayOfWeek];
  if (!establishmentDaySchedule || !establishmentDaySchedule.isOpen) {
    return [];
  }

  // Obter horário do profissional para o dia (se definido)
  const professionalSchedule = professional.schedule;
  let professionalDaySchedule: DaySchedule | null = null;
  
  if (professionalSchedule) {
    professionalDaySchedule = professionalSchedule[dayOfWeek] || null;
    if (professionalDaySchedule && !professionalDaySchedule.isOpen) {
      return [];
    }
  }

  // Usar o horário mais restritivo entre estabelecimento e profissional
  const effectiveSlots = professionalDaySchedule?.slots || establishmentDaySchedule.slots;

  // Gerar todos os horários possíveis
  const allSlots: string[] = [];

  effectiveSlots.forEach((slot) => {
    const startTime = parse(slot.start, "HH:mm", date);
    const endTime = parse(slot.end, "HH:mm", date);

    let currentTime = startTime;

    while (isBefore(currentTime, endTime)) {
      const slotEndTime = addMinutes(currentTime, service.duration);
      
      // Verificar se o serviço cabe no horário
      if (isAfter(slotEndTime, endTime)) {
        break;
      }

      allSlots.push(format(currentTime, "HH:mm"));
      currentTime = addMinutes(currentTime, slotInterval);
    }
  });

  // Filtrar horários já ocupados
  const appointmentsForDay = existingAppointments.filter(
    (apt) => apt.date === dateString && apt.professionalId === professional.id
  );

  const availableSlots = allSlots.filter((slotTime) => {
    const slotStart = parse(slotTime, "HH:mm", date);
    const slotEnd = addMinutes(slotStart, service.duration);

    // Se for hoje, verificar se o horário já passou
    if (isSameDay(date, now)) {
      if (isBefore(slotStart, now)) {
        return false;
      }
    }

    // Verificar conflito com agendamentos existentes
    const hasConflict = appointmentsForDay.some((apt) => {
      const aptStart = parse(apt.time, "HH:mm", date);
      const aptEnd = addMinutes(aptStart, apt.duration);

      // Há conflito se os intervalos se sobrepõem
      return (
        (isBefore(slotStart, aptEnd) && isAfter(slotEnd, aptStart)) ||
        (isBefore(aptStart, slotEnd) && isAfter(aptEnd, slotStart))
      );
    });

    return !hasConflict;
  });

  // Verificar bloqueios parciais do dia
  const partialBlock = blockedDates.find(
    (bd) => bd.date === dateString && !bd.allDay && bd.slots
  );

  if (partialBlock && partialBlock.slots) {
    return availableSlots.filter((slotTime) => {
      const slotStart = parse(slotTime, "HH:mm", date);
      
      // Verificar se o slot está em algum horário bloqueado
      const isBlocked = partialBlock.slots!.some((blockedSlot) => {
        const blockStart = parse(blockedSlot.start, "HH:mm", date);
        const blockEnd = parse(blockedSlot.end, "HH:mm", date);
        
        return !isBefore(slotStart, blockStart) && isBefore(slotStart, blockEnd);
      });

      return !isBlocked;
    });
  }

  return availableSlots;
}

/**
 * Verifica se um dia está disponível (tem pelo menos 1 horário)
 */
export function isDayAvailable(
  date: Date,
  establishmentSchedule: WeeklySchedule,
  blockedDates: BlockedDate[],
  professional?: Professional
): boolean {
  const dayOfWeek = getDay(date);
  const dateString = format(date, "yyyy-MM-dd");
  const today = startOfDay(new Date());

  // Verificar se a data é no passado
  if (isBefore(startOfDay(date), today)) {
    return false;
  }

  // Verificar se a data está bloqueada
  const blockedDate = blockedDates.find(
    (bd) => bd.date === dateString && bd.allDay
  );
  if (blockedDate) {
    return false;
  }

  // Verificar horário do estabelecimento
  const establishmentDaySchedule = establishmentSchedule[dayOfWeek];
  if (!establishmentDaySchedule || !establishmentDaySchedule.isOpen) {
    return false;
  }

  // Verificar horário do profissional (se aplicável)
  if (professional?.schedule) {
    const professionalDaySchedule = professional.schedule[dayOfWeek];
    if (!professionalDaySchedule || !professionalDaySchedule.isOpen) {
      return false;
    }
  }

  return true;
}

/**
 * Filtra profissionais disponíveis para um serviço específico
 */
export function getAvailableProfessionalsForService(
  professionals: Professional[],
  service: Service
): Professional[] {
  return professionals.filter((professional) => {
    // Deve estar ativo
    if (!professional.isActive) return false;

    // Verificar se o profissional oferece o serviço
    if (service.professionalIds && service.professionalIds.length > 0) {
      return service.professionalIds.includes(professional.id);
    }

    // Se o serviço não especifica profissionais, verificar pelo profissional
    if (professional.serviceIds && professional.serviceIds.length > 0) {
      return professional.serviceIds.includes(service.id);
    }

    // Se não há restrições, todos os profissionais ativos podem fazer
    return true;
  });
}

/**
 * Filtra serviços ativos
 */
export function getActiveServices(services: Service[]): Service[] {
  return services.filter((service) => service.isActive);
}

/**
 * Formata preço em BRL
 */
export function formatPrice(price: number): string {
  return new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(price);
}

/**
 * Formata duração em texto legível
 */
export function formatDuration(minutes: number): string {
  if (minutes < 60) {
    return `${minutes} min`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  if (remainingMinutes === 0) {
    return `${hours}h`;
  }
  
  return `${hours}h ${remainingMinutes}min`;
}

/**
 * Formata número de WhatsApp para link
 */
export function formatWhatsAppLink(phone: string, message?: string): string {
  // Remove caracteres não numéricos
  const cleanPhone = phone.replace(/\D/g, "");
  
  let url = `https://wa.me/${cleanPhone}`;
  
  if (message) {
    url += `?text=${encodeURIComponent(message)}`;
  }
  
  return url;
}
