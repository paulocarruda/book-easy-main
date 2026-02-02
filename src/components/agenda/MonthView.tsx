import {
  format,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addDays,
  isSameMonth,
  isSameDay,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { cn } from "@/lib/utils";

interface Appointment {
  id: string;
  date: Date;
  time: string;
  clientName: string;
  service: string;
  status: "confirmed" | "pending" | "cancelled";
}

interface BlockedTime {
  id: string;
  date: Date;
  startTime: string;
  endTime: string;
  reason: string;
}

interface MonthViewProps {
  currentDate: Date;
  appointments: Appointment[];
  blockedTimes: BlockedTime[];
  onDayClick: (date: Date) => void;
}

const weekDays = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export function MonthView({
  currentDate,
  appointments,
  blockedTimes,
  onDayClick,
}: MonthViewProps) {
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(monthStart);
  const calendarStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const calendarEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });

  const today = new Date();

  const getDaysArray = () => {
    const days = [];
    let day = calendarStart;
    while (day <= calendarEnd) {
      days.push(day);
      day = addDays(day, 1);
    }
    return days;
  };

  const getAppointmentsForDay = (date: Date) => {
    return appointments.filter((apt) => isSameDay(apt.date, date));
  };

  const hasBlockedTime = (date: Date) => {
    return blockedTimes.some((bt) => isSameDay(bt.date, date));
  };

  const getStatusDot = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-primary";
      case "pending":
        return "bg-warning";
      case "cancelled":
        return "bg-destructive";
      default:
        return "bg-muted";
    }
  };

  const days = getDaysArray();

  return (
    <div className="bg-card rounded-xl border shadow-sm overflow-hidden">
      {/* Header with weekdays */}
      <div className="grid grid-cols-7 bg-muted/50 border-b">
        {weekDays.map((day) => (
          <div
            key={day}
            className="p-3 text-center text-sm font-medium text-muted-foreground"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="grid grid-cols-7">
        {days.map((day, index) => {
          const isCurrentMonth = isSameMonth(day, currentDate);
          const isToday = isSameDay(day, today);
          const dayAppointments = getAppointmentsForDay(day);
          const isBlocked = hasBlockedTime(day);

          return (
            <div
              key={index}
              className={cn(
                "min-h-[100px] p-2 border-b border-r cursor-pointer hover:bg-muted/30 transition-colors",
                !isCurrentMonth && "bg-muted/20 text-muted-foreground",
                isBlocked && "bg-destructive/5",
                (index + 1) % 7 === 0 && "border-r-0"
              )}
              onClick={() => onDayClick(day)}
            >
              <div className="flex items-start justify-between">
                <span
                  className={cn(
                    "text-sm font-medium",
                    isToday &&
                      "bg-primary text-primary-foreground rounded-full w-7 h-7 flex items-center justify-center"
                  )}
                >
                  {format(day, "d")}
                </span>
                {isBlocked && (
                  <span className="text-[10px] px-1.5 py-0.5 bg-destructive/20 text-destructive rounded">
                    Bloq.
                  </span>
                )}
              </div>

              {/* Appointments */}
              <div className="mt-1 space-y-1">
                {dayAppointments.slice(0, 3).map((apt) => (
                  <div
                    key={apt.id}
                    className="flex items-center gap-1 text-[10px]"
                  >
                    <span
                      className={cn("w-1.5 h-1.5 rounded-full", getStatusDot(apt.status))}
                    />
                    <span className="truncate">{apt.time} {apt.clientName}</span>
                  </div>
                ))}
                {dayAppointments.length > 3 && (
                  <p className="text-[10px] text-muted-foreground">
                    +{dayAppointments.length - 3} mais
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
