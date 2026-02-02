import { format, isSameDay } from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface Appointment {
  id: string;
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

interface DayViewProps {
  currentDate: Date;
  appointments: Appointment[];
  blockedTimes: BlockedTime[];
  onTimeSlotClick: (time: string) => void;
}

const timeSlots = Array.from({ length: 24 }, (_, i) => {
  const hour = i.toString().padStart(2, "0");
  return `${hour}:00`;
});

export function DayView({
  currentDate,
  appointments,
  blockedTimes,
  onTimeSlotClick,
}: DayViewProps) {
  const isToday = isSameDay(currentDate, new Date());

  const getAppointmentForSlot = (time: string) => {
    return appointments.find((apt) => apt.time === time);
  };

  const getBlockedTimeForSlot = (time: string) => {
    return blockedTimes.find(
      (bt) => isSameDay(bt.date, currentDate) && bt.startTime <= time && bt.endTime > time
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-primary/10 border-primary text-primary";
      case "pending":
        return "bg-warning/10 border-warning text-warning";
      case "cancelled":
        return "bg-destructive/10 border-destructive text-destructive";
      default:
        return "bg-muted";
    }
  };

  return (
    <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-muted/50 p-4 border-b">
        <div className="text-center">
          <p className="text-sm text-muted-foreground">
            {format(currentDate, "EEEE", { locale: ptBR })}
          </p>
          <p
            className={cn(
              "text-2xl font-bold mt-1",
              isToday && "bg-primary text-primary-foreground rounded-full w-10 h-10 flex items-center justify-center mx-auto"
            )}
          >
            {format(currentDate, "d")}
          </p>
        </div>
      </div>

      {/* Time slots */}
      <div className="divide-y max-h-[600px] overflow-y-auto">
        {timeSlots.map((time) => {
          const appointment = getAppointmentForSlot(time);
          const blockedTime = getBlockedTimeForSlot(time);

          return (
            <div
              key={time}
              className={cn(
                "flex min-h-[60px] hover:bg-muted/30 transition-colors cursor-pointer",
                blockedTime && "bg-muted/50"
              )}
              onClick={() => !blockedTime && onTimeSlotClick(time)}
            >
              <div className="w-20 shrink-0 p-3 text-sm text-muted-foreground border-r bg-muted/20">
                {time}
              </div>
              <div className="flex-1 p-2">
                {blockedTime ? (
                  <div className="bg-destructive/10 border border-destructive/30 rounded-lg p-2 text-sm">
                    <span className="font-medium text-destructive">Bloqueado</span>
                    <span className="text-muted-foreground ml-2">
                      {blockedTime.reason}
                    </span>
                  </div>
                ) : appointment ? (
                  <div
                    className={cn(
                      "rounded-lg p-2 border-l-4",
                      getStatusColor(appointment.status)
                    )}
                  >
                    <p className="font-medium text-sm">{appointment.clientName}</p>
                    <p className="text-xs text-muted-foreground">
                      {appointment.service} • {appointment.professional}
                    </p>
                    <p className="text-xs mt-1">
                      {appointment.time} - {appointment.endTime}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
