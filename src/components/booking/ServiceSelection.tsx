import { Clock, Check } from "lucide-react";
import { Service } from "@/types/booking";
import { cn } from "@/lib/utils";
import { formatPrice, formatDuration } from "@/utils/bookingUtils";

interface ServiceSelectionProps {
  services: Service[];
  selectedService: Service | null;
  onSelect: (service: Service) => void;
}

export function ServiceSelection({
  services,
  selectedService,
  onSelect,
}: ServiceSelectionProps) {
  // Filtra apenas serviços ativos
  const activeServices = services.filter(s => s.isActive);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          Escolha o serviço
        </h2>
        <p className="text-muted-foreground mt-1">
          Selecione o serviço que deseja agendar
        </p>
      </div>

      {activeServices.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <p>Nenhum serviço disponível no momento.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {activeServices.map((service) => {
            const isSelected = selectedService?.id === service.id;

            return (
              <button
                key={service.id}
                onClick={() => onSelect(service)}
                className={cn(
                  "w-full p-4 rounded-xl border-2 text-left transition-all",
                  "hover:border-primary/50 hover:bg-primary/5",
                  isSelected
                    ? "border-primary bg-primary/10"
                    : "border-border bg-card"
                )}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-medium text-foreground">
                        {service.name}
                      </h3>
                      {isSelected && (
                        <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                          <Check className="h-3 w-3 text-primary-foreground" />
                        </div>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                      {service.description}
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <Clock className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">
                        {formatDuration(service.duration)}
                      </span>
                    </div>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <span className="text-lg font-semibold text-primary">
                      {formatPrice(service.price)}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
