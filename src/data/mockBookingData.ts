import { Establishment, Service, Professional } from "@/types/booking";

// Dados mock do estabelecimento - será substituído por dados do banco
export const mockEstablishmentData: Establishment = {
  id: "1",
  name: "Barbearia Premium",
  slug: "barbearia-premium",
  logo: undefined, // Pode ser uma URL de imagem
  whatsapp: "5511999999999",
  phone: "(11) 99999-9999",
  email: "contato@barbeariapremium.com",
  address: "Rua das Flores, 123 - Centro, São Paulo/SP",
  description: "A melhor barbearia da região, oferecendo serviços de qualidade há mais de 10 anos.",
  primaryColor: "#16a34a", // Verde
  schedule: {
    0: null, // Domingo - fechado
    1: { isOpen: true, slots: [{ start: "08:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
    2: { isOpen: true, slots: [{ start: "08:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
    3: { isOpen: true, slots: [{ start: "08:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
    4: { isOpen: true, slots: [{ start: "08:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
    5: { isOpen: true, slots: [{ start: "08:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
    6: { isOpen: true, slots: [{ start: "08:00", end: "12:00" }] }, // Sábado - meio período
  },
  blockedDates: [
    { date: "2024-12-25", reason: "Natal", allDay: true },
    { date: "2024-12-31", reason: "Réveillon", allDay: true },
    { date: "2025-01-01", reason: "Ano Novo", allDay: true },
  ],
};

export const mockServicesData: Service[] = [
  {
    id: "1",
    name: "Corte Masculino",
    description: "Corte tradicional com máquina e tesoura, finalização com pomada ou gel",
    duration: 30,
    price: 45,
    isActive: true,
    professionalIds: ["1", "2", "3"],
  },
  {
    id: "2",
    name: "Barba Completa",
    description: "Aparar, desenhar e hidratar a barba com produtos premium",
    duration: 30,
    price: 35,
    isActive: true,
    professionalIds: ["1", "2"],
  },
  {
    id: "3",
    name: "Corte + Barba",
    description: "Combo completo de corte e barba com desconto especial",
    duration: 60,
    price: 70,
    isActive: true,
    professionalIds: ["1", "2"],
  },
  {
    id: "4",
    name: "Pigmentação",
    description: "Pigmentação para cabelo ou barba, cobertura de fios brancos",
    duration: 45,
    price: 60,
    isActive: true,
    professionalIds: ["1"],
  },
  {
    id: "5",
    name: "Hidratação Capilar",
    description: "Tratamento profundo para cabelos ressecados e danificados",
    duration: 40,
    price: 50,
    isActive: true,
    professionalIds: ["2", "3"],
  },
  {
    id: "6",
    name: "Design de Sobrancelha",
    description: "Design e limpeza de sobrancelha masculina",
    duration: 15,
    price: 20,
    isActive: false, // Serviço inativo - não aparecerá na listagem
    professionalIds: ["3"],
  },
];

export const mockProfessionalsData: Professional[] = [
  {
    id: "1",
    name: "Carlos Lima",
    role: "Barbeiro Senior",
    avatar: undefined,
    isActive: true,
    serviceIds: ["1", "2", "3", "4"],
    schedule: {
      0: null,
      1: { isOpen: true, slots: [{ start: "08:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
      2: { isOpen: true, slots: [{ start: "08:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
      3: { isOpen: true, slots: [{ start: "08:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
      4: { isOpen: true, slots: [{ start: "08:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
      5: { isOpen: true, slots: [{ start: "08:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
      6: { isOpen: true, slots: [{ start: "08:00", end: "12:00" }] },
    },
  },
  {
    id: "2",
    name: "Pedro Santos",
    role: "Barbeiro",
    avatar: undefined,
    isActive: true,
    serviceIds: ["1", "2", "3", "5"],
    schedule: {
      0: null,
      1: { isOpen: true, slots: [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "17:00" }] },
      2: { isOpen: true, slots: [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "17:00" }] },
      3: null, // Folga na quarta
      4: { isOpen: true, slots: [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "17:00" }] },
      5: { isOpen: true, slots: [{ start: "09:00", end: "12:00" }, { start: "14:00", end: "17:00" }] },
      6: { isOpen: true, slots: [{ start: "09:00", end: "13:00" }] },
    },
  },
  {
    id: "3",
    name: "Lucas Oliveira",
    role: "Barbeiro",
    avatar: undefined,
    isActive: true,
    serviceIds: ["1", "5"],
    schedule: {
      0: null,
      1: { isOpen: true, slots: [{ start: "10:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
      2: { isOpen: true, slots: [{ start: "10:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
      3: { isOpen: true, slots: [{ start: "10:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
      4: { isOpen: true, slots: [{ start: "10:00", end: "12:00" }, { start: "14:00", end: "18:00" }] },
      5: null, // Folga na sexta
      6: null, // Folga no sábado
    },
  },
  {
    id: "4",
    name: "Ricardo Mendes",
    role: "Barbeiro Júnior",
    avatar: undefined,
    isActive: false, // Profissional inativo - não aparecerá na listagem
    serviceIds: ["1"],
  },
];

// Agendamentos já existentes (para verificar disponibilidade)
export const mockExistingAppointments = [
  { date: "2025-01-22", time: "09:00", professionalId: "1", duration: 30 },
  { date: "2025-01-22", time: "10:00", professionalId: "1", duration: 60 },
  { date: "2025-01-22", time: "14:00", professionalId: "2", duration: 30 },
];
