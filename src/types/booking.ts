// Tipos para o sistema de agendamento público

export interface Establishment {
  id: string;
  name: string;
  slug: string;
  logo?: string;
  whatsapp?: string;
  phone?: string;
  email?: string;
  address?: string;
  description?: string;
  primaryColor?: string;
  schedule: WeeklySchedule;
  blockedDates: BlockedDate[];
}

export interface WeeklySchedule {
  // 0 = Domingo, 1 = Segunda, ..., 6 = Sábado
  [key: number]: DaySchedule | null;
}

export interface DaySchedule {
  isOpen: boolean;
  slots: TimeSlot[];
}

export interface TimeSlot {
  start: string; // "08:00"
  end: string;   // "12:00"
}

export interface BlockedDate {
  date: string; // ISO date string
  reason?: string;
  allDay: boolean;
  slots?: TimeSlot[]; // Se não for o dia todo, quais horários estão bloqueados
}

export interface Service {
  id: string;
  name: string;
  description: string;
  duration: number; // minutos
  price: number;
  isActive: boolean;
  professionalIds?: string[]; // Profissionais que realizam este serviço
}

export interface Professional {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  isActive: boolean;
  serviceIds?: string[]; // Serviços que este profissional realiza
  schedule?: WeeklySchedule; // Horário específico do profissional (opcional)
}

export interface BookingFormData {
  establishmentId: string;
  serviceId: string;
  professionalId: string;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  notes?: string;
}

export interface Appointment {
  id: string;
  establishment: Establishment;
  service: Service;
  professional: Professional;
  date: string;
  time: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  notes?: string;
  status: 'pending' | 'confirmed' | 'cancelled' | 'completed';
  createdAt: string;
}
