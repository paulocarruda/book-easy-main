import { User, Check } from "lucide-react";
import { Professional, Service } from "@/types/booking";
import { cn } from "@/lib/utils";
import { getAvailableProfessionalsForService } from "@/utils/bookingUtils";

interface ProfessionalSelectionProps {
  professionals: Professional[];
  selectedService: Service | null;
  selectedProfessional: Professional | null;
  onSelect: (professional: Professional) => void;
}

export function ProfessionalSelection({
  professionals,
  selectedService,
  selectedProfessional,
  onSelect,
}: ProfessionalSelectionProps) {
  // Filtra profissionais disponíveis para o serviço selecionado
  const availableProfessionals = selectedService
    ? getAvailableProfessionalsForService(professionals, selectedService)
    : professionals.filter(p => p.isActive);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-foreground">
          Escolha o profissional
        </h2>
        <p className="text-muted-foreground mt-1">
          Selecione quem vai realizar o atendimento
        </p>
      </div>

      {availableProfessionals.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <p>Nenhum profissional disponível para este serviço.</p>
          <p className="text-sm mt-1">Tente selecionar outro serviço.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {availableProfessionals.map((professional) => {
            const isSelected = selectedProfessional?.id === professional.id;

            return (
              <button
                key={professional.id}
                onClick={() => onSelect(professional)}
                className={cn(
                  "w-full p-4 rounded-xl border-2 text-left transition-all",
                  "hover:border-primary/50 hover:bg-primary/5",
                  isSelected
                    ? "border-primary bg-primary/10"
                    : "border-border bg-card"
                )}
              >
                <div className="flex items-center gap-4">
                  {/* Avatar */}
                  {professional.avatar ? (
                    <img
                      src={professional.avatar}
                      alt={professional.name}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center">
                      <User className="h-6 w-6 text-muted-foreground" />
                    </div>
                  )}

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-foreground">
                      {professional.name}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {professional.role}
                    </p>
                  </div>

                  {/* Check */}
                  {isSelected && (
                    <div className="w-6 h-6 rounded-full bg-primary flex items-center justify-center flex-shrink-0">
                      <Check className="h-4 w-4 text-primary-foreground" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
