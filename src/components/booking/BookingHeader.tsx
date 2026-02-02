import { Establishment } from "@/types/booking";
import { Calendar, MapPin, Phone, MessageCircle } from "lucide-react";
import { formatWhatsAppLink } from "@/utils/bookingUtils";

interface BookingHeaderProps {
  establishment: Establishment;
}

export function BookingHeader({ establishment }: BookingHeaderProps) {
  return (
    <header className="sticky top-0 z-10 bg-card border-b">
      <div className="max-w-2xl mx-auto px-4 py-4">
        <div className="flex items-center gap-4">
          {/* Logo ou Ícone */}
          {establishment.logo ? (
            <img
              src={establishment.logo}
              alt={`Logo ${establishment.name}`}
              className="w-12 h-12 rounded-xl object-cover"
            />
          ) : (
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center"
              style={{ backgroundColor: establishment.primaryColor || 'hsl(var(--primary))' }}
            >
              <Calendar className="h-6 w-6 text-white" />
            </div>
          )}

          {/* Info do Estabelecimento */}
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-foreground text-lg truncate">
              {establishment.name}
            </h1>
            {establishment.address && (
              <p className="text-sm text-muted-foreground flex items-center gap-1 truncate">
                <MapPin className="h-3 w-3 flex-shrink-0" />
                <span className="truncate">{establishment.address}</span>
              </p>
            )}
          </div>

          {/* Ações rápidas */}
          <div className="flex items-center gap-2">
            {establishment.phone && (
              <a
                href={`tel:${establishment.phone.replace(/\D/g, "")}`}
                className="p-2 rounded-lg hover:bg-muted transition-colors"
                title="Ligar"
              >
                <Phone className="h-5 w-5 text-muted-foreground" />
              </a>
            )}
            {establishment.whatsapp && (
              <a
                href={formatWhatsAppLink(establishment.whatsapp, `Olá! Gostaria de saber mais sobre a ${establishment.name}.`)}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2 rounded-lg bg-[#25D366] hover:bg-[#20BD5A] transition-colors"
                title="WhatsApp"
              >
                <MessageCircle className="h-5 w-5 text-white" />
              </a>
            )}
          </div>
        </div>

        {/* Descrição (opcional) */}
        {establishment.description && (
          <p className="mt-3 text-sm text-muted-foreground line-clamp-2">
            {establishment.description}
          </p>
        )}
      </div>
    </header>
  );
}
