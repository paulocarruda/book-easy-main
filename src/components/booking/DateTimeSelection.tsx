import { useState, useMemo } from "react";
import { format, addDays, isSameDay, isToday, startOfDay, getDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { ChevronLeft, ChevronRight, Clock, CalendarX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Establishment, Professional, Service } from "@/types/booking";
import { generateAvailableSlots, isDayAvailable } from "@/utils/bookingUtils";

interface DateTimeSelectionProps {
  selectedDate: Date | null;
  selectedTime: string | null;
  onDateSelect: (date: Date) => void;
  onTimeSelect: (time: string) => void;
  establishment: Establishment;
  professional: Professional;
  service: Service;
  existingAppointments: { date: string; time: string; professionalId: string; duration: number }[];
}

export function DateTimeSelection({
  selectedDate,
  selectedTime,
  onDateSelect,
  onTimeSelect,
  establishment,
  professional,
  service,
  existingAppointments,
}: DateTimeSelectionProps) {
  const [startIndex, setStartIndex] = useState(0);
  const daysToShow = 7;
  const today = startOfDay(new Date());

  // Gera próximos 30 dias
  const dates = useMemo(() => 
    Array.from({ length: 30 }, (_, i) => addDays(today, i)),
    [today]
  );
  
  const visibleDates = dates.slice(startIndex, startIndex + daysToShow);

  // Gera horários disponíveis para a data selecionada
  const availableSlots = useMemo(() => {
    if (!selectedDate) return [];
    
    return generateAvailableSlots(
      selectedDate,
      establishment.schedule,
      establishment.blockedDates,
      professional,
      service,
      existingAppointments
    );
  }, [selectedDate, establishment, professional, service, existingAppointments]);

  // Verifica se cada dia está disponível (para feedback visual)
  const daysAvailability = useMemo(() => {
    return visibleDates.map(date => ({
      date,
      isAvailable: isDayAvailable(
        date,
        establishment.schedule,
        establishment.blockedDates,
        professional
      )
    }));
  }, [visibleDates, establishment, professional]);

  const handlePrevious = () => {
    setStartIndex(Math.max(0, startIndex - daysToShow));
  };

  const handleNext = () => {
    setStartIndex(Math.min(dates.length - daysToShow, startIndex + daysToShow));
  };

  const handleDateSelect = (date: Date) => {
    onDateSelect(date);
    onTimeSelect(""); // Limpa horário selecionado ao mudar de data
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          Escolha a data e horário
        </h2>
        <p className="text-muted-foreground mt-1">
          Selecione quando você deseja ser atendido
        </p>
      </div>

      {/* Date selection */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-foreground">Data</h3>
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              onClick={handlePrevious}
              disabled={startIndex === 0}
              className="h-8 w-8"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleNext}
              disabled={startIndex >= dates.length - daysToShow}
              className="h-8 w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-7 gap-2">
          {daysAvailability.map(({ date, isAvailable }) => {
            const isSelected = selectedDate && isSameDay(date, selectedDate);
            const isTodayDate = isToday(date);

            return (
              <button
                key={date.toISOString()}
                onClick={() => isAvailable && handleDateSelect(date)}
                disabled={!isAvailable}
                className={cn(
                  "flex flex-col items-center p-2 sm:p-3 rounded-xl border-2 transition-all relative",
                  isAvailable && "hover:border-primary/50 hover:bg-primary/5",
                  isSelected
                    ? "border-primary bg-primary/10"
                    : isAvailable
                      ? "border-border bg-card"
                      : "border-border bg-muted/50 opacity-50 cursor-not-allowed",
                  isTodayDate && !isSelected && isAvailable && "border-primary/30"
                )}
              >
                <span className={cn(
                  "text-[10px] sm:text-xs uppercase",
                  isAvailable ? "text-muted-foreground" : "text-muted-foreground/50"
                )}>
                  {format(date, "EEE", { locale: ptBR })}
                </span>
                <span
                  className={cn(
                    "text-lg sm:text-xl font-semibold mt-1",
                    isSelected ? "text-primary" : isAvailable ? "text-foreground" : "text-muted-foreground/50"
                  )}
                >
                  {format(date, "d")}
                </span>
                <span className={cn(
                  "text-[10px] sm:text-xs",
                  isAvailable ? "text-muted-foreground" : "text-muted-foreground/50"
                )}>
                  {format(date, "MMM", { locale: ptBR })}
                </span>
                
                {/* Indicador de indisponível */}
                {!isAvailable && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-full h-[1px] bg-muted-foreground/30 rotate-45 absolute" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Time selection */}
      {selectedDate && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-muted-foreground" />
            <h3 className="font-medium text-foreground">Horários disponíveis</h3>
          </div>

          {availableSlots.length > 0 ? (
            <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
              {availableSlots.map((time) => {
                const isSelected = selectedTime === time;

                return (
                  <button
                    key={time}
                    onClick={() => onTimeSelect(time)}
                    className={cn(
                      "py-2 px-3 rounded-lg border-2 text-sm font-medium transition-all",
                      "hover:border-primary/50 hover:bg-primary/5",
                      isSelected
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-card text-foreground"
                    )}
                  >
                    {time}
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <CalendarX className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>Nenhum horário disponível para esta data.</p>
              <p className="text-sm mt-1">
                {isDayAvailable(selectedDate, establishment.schedule, establishment.blockedDates, professional)
                  ? "Todos os horários já estão ocupados. Tente outra data."
                  : "Este dia não está disponível para agendamento."
                }
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
