import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  Calendar,
  Clock,
  User,
  Scissors,
  Mail,
  Phone,
  CheckCircle2,
} from "lucide-react";

interface BookingDetails {
  service: {
    name: string;
    duration: number;
    price: number | null;
  };
  professional: {
    name: string;
  };
  date: Date;
  time: string;
  client: {
    name: string;
    phone: string;
    email: string;
    notes?: string;
  };
}

interface BookingConfirmationProps {
  booking: BookingDetails;
  isConfirmed?: boolean;
}

export function BookingConfirmation({
  booking,
  isConfirmed = false,
}: BookingConfirmationProps) {
  const formatPrice = (price: number | null) => {
    if (price === null) return "A consultar";
    return new Intl.NumberFormat("pt-BR", {
      style: "currency",
      currency: "BRL",
    }).format(price);
  };

  if (isConfirmed) {
    return (
      <div className="text-center space-y-6">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-10 w-10 text-primary" />
        </div>

        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Agendamento Confirmado!
          </h2>
          <p className="text-muted-foreground mt-2">
            Seu horário foi reservado com sucesso. Você receberá uma confirmação
            por e-mail.
          </p>
        </div>

        <div className="bg-card border rounded-xl p-6 text-left max-w-md mx-auto">
          <h3 className="font-semibold text-foreground mb-4">
            Detalhes do agendamento
          </h3>

          <div className="space-y-3">
            <div className="flex items-center gap-3 text-sm">
              <Scissors className="h-4 w-4 text-primary" />
              <span className="text-foreground">{booking.service.name}</span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <User className="h-4 w-4 text-primary" />
              <span className="text-foreground">{booking.professional.name}</span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Calendar className="h-4 w-4 text-primary" />
              <span className="text-foreground">
                {format(booking.date, "EEEE, d 'de' MMMM 'de' yyyy", {
                  locale: ptBR,
                })}
              </span>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <Clock className="h-4 w-4 text-primary" />
              <span className="text-foreground">
                {booking.time} • {booking.service.duration} min
              </span>
            </div>
          </div>
        </div>

        <p className="text-sm text-muted-foreground">
          Guarde este comprovante. Em caso de dúvidas, entre em contato conosco.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          Confirme seu agendamento
        </h2>
        <p className="text-muted-foreground mt-1">
          Revise os detalhes antes de confirmar
        </p>
      </div>

      <div className="bg-card border rounded-xl divide-y">
        {/* Service */}
        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
              <Scissors className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Serviço</p>
              <p className="font-medium text-foreground">{booking.service.name}</p>
              <p className="text-sm text-muted-foreground mt-1">
                {booking.service.duration} min •{" "}
                {formatPrice(booking.service.price)}
              </p>
            </div>
          </div>
        </div>

        {/* Professional */}
        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
              <User className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Profissional</p>
              <p className="font-medium text-foreground">
                {booking.professional.name}
              </p>
            </div>
          </div>
        </div>

        {/* Date and Time */}
        <div className="p-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
              <Calendar className="h-5 w-5 text-primary" />
            </div>
            <div className="flex-1">
              <p className="text-sm text-muted-foreground">Data e Horário</p>
              <p className="font-medium text-foreground">
                {format(booking.date, "EEEE, d 'de' MMMM", { locale: ptBR })}
              </p>
              <p className="text-sm text-muted-foreground mt-1">
                às {booking.time}
              </p>
            </div>
          </div>
        </div>

        {/* Client info */}
        <div className="p-4 space-y-3">
          <div className="flex items-center gap-3">
            <User className="h-4 w-4 text-muted-foreground" />
            <span className="text-foreground">{booking.client.name}</span>
          </div>
          <div className="flex items-center gap-3">
            <Phone className="h-4 w-4 text-muted-foreground" />
            <span className="text-foreground">{booking.client.phone}</span>
          </div>
          <div className="flex items-center gap-3">
            <Mail className="h-4 w-4 text-muted-foreground" />
            <span className="text-foreground">{booking.client.email}</span>
          </div>
          {booking.client.notes && (
            <div className="pt-2 border-t">
              <p className="text-sm text-muted-foreground">Observações:</p>
              <p className="text-foreground text-sm mt-1">{booking.client.notes}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
