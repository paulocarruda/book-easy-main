import { format, addDays, isSameDay, startOfWeek } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface Appointment {
  id: string;
  date: Date;
  time: string;
  endTime: string;
  clientName: string;
  service: string;
  professional: string;
  status: "confirmed" | "pending" | "cancelled";
}

interface BlockedTime {
  id: string;
  date: Date;
  startTime: string;
  endTime: string;
  reason: string;
}

interface WeekViewProps {
  currentDate: Date;
  appointments: Appointment[];
  blockedTimes: BlockedTime[];
  onTimeSlotClick: (date: Date, time: string) => void;
}

const timeSlots = Array.from({ length: 13 }, (_, i) => {
  const hour = (i + 8).toString().padStart(2, "0");
  return `${hour}:00`;
});

export function WeekView({
  currentDate,
  appointments,
  blockedTimes,
  onTimeSlotClick,
}: WeekViewProps) {
  const weekStart = startOfWeek(currentDate, { weekStartsOn: 0 });
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const today = new Date();

  const getAppointmentForSlot = (date: Date, time: string) => {
    return appointments.find(
      (apt) => isSameDay(apt.date, date) && apt.time === time
    );
  };

  const getBlockedTimeForSlot = (date: Date, time: string) => {
    return blockedTimes.find(
      (bt) =>
        isSameDay(bt.date, date) && bt.startTime <= time && bt.endTime > time
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-primary text-primary-foreground";
      case "pending":
        return "bg-warning text-warning-foreground";
      case "cancelled":
        return "bg-destructive/50 text-destructive-foreground";
      default:
        return "bg-muted";
    }
  };

  return (
    <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
      {/* Header with days */}
      <div className="grid grid-cols-8 border-b bg-muted/50">
        <div className="p-3 border-r" />
        {weekDays.map((day) => {
          const isToday = isSameDay(day, today);
          return (
            <div
              key={day.toISOString()}
              className={cn(
                "p-3 text-center border-r last:border-r-0",
                isToday && "bg-primary/5"
              )}
            >
              <p className="text-xs text-muted-foreground uppercase">
                {format(day, "EEE", { locale: ptBR })}
              </p>
              <p
                className={cn(
                  "text-lg font-semibold mt-1",
                  isToday &&
                    "bg-primary text-primary-foreground rounded-full w-8 h-8 flex items-center justify-center mx-auto"
                )}
              >
                {format(day, "d")}
              </p>
            </div>
          );
        })}
      </div>

      {/* Time grid */}
      <div className="max-h-[500px] overflow-y-auto">
        {timeSlots.map((time) => (
          <div key={time} className="grid grid-cols-8 border-b last:border-b-0">
            <div className="p-2 text-xs text-muted-foreground border-r bg-muted/20 flex items-start justify-center">
              {time}
            </div>
            {weekDays.map((day) => {
              const appointment = getAppointmentForSlot(day, time);
              const blockedTime = getBlockedTimeForSlot(day, time);
              const isToday = isSameDay(day, today);

              return (
                <div
                  key={`${day.toISOString()}-${time}`}
                  className={cn(
                    "min-h-[50px] p-1 border-r last:border-r-0 hover:bg-muted/30 cursor-pointer transition-colors",
                    isToday && "bg-primary/5",
                    blockedTime && "bg-muted/50"
                  )}
                  onClick={() => !blockedTime && onTimeSlotClick(day, time)}
                >
                  {blockedTime ? (
                    <div className="bg-destructive/20 rounded p-1 text-[10px] text-destructive truncate">
                      Bloqueado
                    </div>
                  ) : appointment ? (
                    <div
                      className={cn(
                        "rounded p-1 text-[10px]",
                        getStatusColor(appointment.status)
                      )}
                    >
                      <p className="font-medium truncate">
                        {appointment.clientName}
                      </p>
                      <p className="truncate opacity-80">{appointment.service}</p>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
