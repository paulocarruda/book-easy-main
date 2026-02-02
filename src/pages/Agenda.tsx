import { useState } from "react";
import { addDays } from "date-fns";
import { Plus, Lock } from "lucide-react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { CalendarHeader } from "@/components/agenda/CalendarHeader";
import { DayView } from "@/components/agenda/DayView";
import { WeekView } from "@/components/agenda/WeekView";
import { MonthView } from "@/components/agenda/MonthView";
import { BlockTimeDialog } from "@/components/agenda/BlockTimeDialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

type ViewMode = "day" | "week" | "month";

// Mock data - será substituído por dados reais do banco
const mockAppointments = [
  {
    id: "1",
    date: new Date(),
    time: "09:00",
    endTime: "10:00",
    clientName: "Maria Silva",
    service: "Corte Feminino",
    professional: "Ana Costa",
    status: "confirmed" as const,
  },
  {
    id: "2",
    date: new Date(),
    time: "10:30",
    endTime: "11:00",
    clientName: "João Santos",
    service: "Barba",
    professional: "Carlos Lima",
    status: "pending" as const,
  },
  {
    id: "3",
    date: new Date(),
    time: "14:00",
    endTime: "15:30",
    clientName: "Ana Oliveira",
    service: "Coloração",
    professional: "Ana Costa",
    status: "confirmed" as const,
  },
  {
    id: "4",
    date: addDays(new Date(), 1),
    time: "11:00",
    endTime: "12:00",
    clientName: "Pedro Alves",
    service: "Corte Masculino",
    professional: "Carlos Lima",
    status: "confirmed" as const,
  },
  {
    id: "5",
    date: addDays(new Date(), 2),
    time: "15:00",
    endTime: "16:00",
    clientName: "Lucia Ferreira",
    service: "Manicure",
    professional: "Mariana Santos",
    status: "pending" as const,
  },
];

const initialBlockedTimes = [
  {
    id: "1",
    date: addDays(new Date(), 3),
    startTime: "12:00",
    endTime: "14:00",
    reason: "Almoço",
  },
];

export default function Agenda() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [viewMode, setViewMode] = useState<ViewMode>("week");
  const [blockedTimes, setBlockedTimes] = useState(initialBlockedTimes);
  const [blockDialogOpen, setBlockDialogOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();
  const [selectedTime, setSelectedTime] = useState<string | undefined>();
  const { toast } = useToast();

  const handleTimeSlotClick = (date: Date, time?: string) => {
    setSelectedDate(date);
    setSelectedTime(time);
    setBlockDialogOpen(true);
  };

  const handleDayViewTimeSlotClick = (time: string) => {
    handleTimeSlotClick(currentDate, time);
  };

  const handleWeekViewTimeSlotClick = (date: Date, time: string) => {
    handleTimeSlotClick(date, time);
  };

  const handleMonthViewDayClick = (date: Date) => {
    // Ao clicar em um dia no mês, mudar para visualização diária
    setCurrentDate(date);
    setViewMode("day");
  };

  const handleBlockTime = (data: {
    date: Date;
    startTime: string;
    endTime: string;
    reason: string;
  }) => {
    const newBlock = {
      id: Date.now().toString(),
      ...data,
    };
    setBlockedTimes([...blockedTimes, newBlock]);
    setBlockDialogOpen(false);
    toast({
      title: "Horário bloqueado",
      description: `Bloqueio criado com sucesso.`,
    });
  };

  const handleNewBlockClick = () => {
    setSelectedDate(undefined);
    setSelectedTime(undefined);
    setBlockDialogOpen(true);
  };

  return (
    <DashboardLayout
      title="Agenda"
      description="Visualize e gerencie sua agenda de atendimentos"
    >
      <div className="space-y-4">
        {/* Actions bar */}
        <div className="flex items-center justify-end gap-2">
          <Button variant="outline" onClick={handleNewBlockClick}>
            <Lock className="h-4 w-4 mr-2" />
            Bloquear Horário
          </Button>
        </div>

        {/* Calendar header with navigation and view modes */}
        <CalendarHeader
          currentDate={currentDate}
          viewMode={viewMode}
          onDateChange={setCurrentDate}
          onViewModeChange={setViewMode}
        />

        {/* Calendar views */}
        {viewMode === "day" && (
          <DayView
            currentDate={currentDate}
            appointments={mockAppointments}
            blockedTimes={blockedTimes}
            onTimeSlotClick={handleDayViewTimeSlotClick}
          />
        )}

        {viewMode === "week" && (
          <WeekView
            currentDate={currentDate}
            appointments={mockAppointments}
            blockedTimes={blockedTimes}
            onTimeSlotClick={handleWeekViewTimeSlotClick}
          />
        )}

        {viewMode === "month" && (
          <MonthView
            currentDate={currentDate}
            appointments={mockAppointments}
            blockedTimes={blockedTimes}
            onDayClick={handleMonthViewDayClick}
          />
        )}

        {/* Legend */}
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-primary" />
            <span>Confirmado</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-warning" />
            <span>Pendente</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-destructive" />
            <span>Cancelado</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3 h-3 rounded bg-destructive/20" />
            <span>Bloqueado</span>
          </div>
        </div>
      </div>

      {/* Block time dialog */}
      <BlockTimeDialog
        open={blockDialogOpen}
        onOpenChange={setBlockDialogOpen}
        initialDate={selectedDate}
        initialTime={selectedTime}
        onSave={handleBlockTime}
      />
    </DashboardLayout>
  );
}
