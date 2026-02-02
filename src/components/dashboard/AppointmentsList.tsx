import { Clock, MoreHorizontal, User, Scissors, Check, X, RefreshCw } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

type AppointmentStatus = "confirmado" | "pendente" | "cancelado" | "concluido";

interface Appointment {
  id: string;
  clientName: string;
  clientPhone: string;
  service: string;
  professional: string;
  time: string;
  duration: number;
  status: AppointmentStatus;
}

const statusConfig: Record<AppointmentStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline"; className: string }> = {
  confirmado: { label: "Confirmado", variant: "default", className: "bg-success hover:bg-success/90" },
  pendente: { label: "Pendente", variant: "secondary", className: "bg-warning hover:bg-warning/90 text-warning-foreground" },
  cancelado: { label: "Cancelado", variant: "destructive", className: "" },
  concluido: { label: "Concluído", variant: "outline", className: "border-success text-success" },
};

// Mock data - will be replaced with real data from Supabase
const mockAppointments: Appointment[] = [
  {
    id: "1",
    clientName: "João Silva",
    clientPhone: "(11) 99999-1234",
    service: "Corte de Cabelo",
    professional: "Carlos",
    time: "09:00",
    duration: 30,
    status: "confirmado",
  },
  {
    id: "2",
    clientName: "Maria Santos",
    clientPhone: "(11) 98888-5678",
    service: "Manicure",
    professional: "Ana",
    time: "10:00",
    duration: 45,
    status: "pendente",
  },
  {
    id: "3",
    clientName: "Pedro Costa",
    clientPhone: "(11) 97777-9012",
    service: "Barba",
    professional: "Carlos",
    time: "11:00",
    duration: 20,
    status: "confirmado",
  },
  {
    id: "4",
    clientName: "Ana Oliveira",
    clientPhone: "(11) 96666-3456",
    service: "Coloração",
    professional: "Juliana",
    time: "14:00",
    duration: 120,
    status: "pendente",
  },
  {
    id: "5",
    clientName: "Lucas Mendes",
    clientPhone: "(11) 95555-7890",
    service: "Corte + Barba",
    professional: "Carlos",
    time: "16:00",
    duration: 50,
    status: "cancelado",
  },
];

export function AppointmentsList() {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-lg font-semibold">Agendamentos de Hoje</CardTitle>
        <Button variant="outline" size="sm">
          Ver todos
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        <div className="divide-y">
          {mockAppointments.map((appointment) => (
            <div
              key={appointment.id}
              className="flex items-center justify-between p-4 hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
                  <User className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{appointment.clientName}</p>
                  <p className="text-sm text-muted-foreground">{appointment.clientPhone}</p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="hidden md:flex items-center gap-2 text-sm text-muted-foreground">
                  <Scissors className="h-4 w-4" />
                  <span>{appointment.service}</span>
                </div>

                <div className="hidden lg:flex items-center gap-2 text-sm text-muted-foreground">
                  <User className="h-4 w-4" />
                  <span>{appointment.professional}</span>
                </div>

                <div className="flex items-center gap-2 text-sm font-medium">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span>{appointment.time}</span>
                  <span className="text-muted-foreground">({appointment.duration}min)</span>
                </div>

                <Badge
                  variant={statusConfig[appointment.status].variant}
                  className={cn("min-w-[100px] justify-center", statusConfig[appointment.status].className)}
                >
                  {statusConfig[appointment.status].label}
                </Badge>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <MoreHorizontal className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem className="gap-2">
                      <Check className="h-4 w-4" />
                      Confirmar
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2">
                      <RefreshCw className="h-4 w-4" />
                      Reagendar
                    </DropdownMenuItem>
                    <DropdownMenuItem className="gap-2 text-destructive">
                      <X className="h-4 w-4" />
                      Cancelar
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
