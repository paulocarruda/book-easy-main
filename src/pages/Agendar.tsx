import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Calendar, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BookingProgress } from "@/components/booking/BookingProgress";
import { BookingHeader } from "@/components/booking/BookingHeader";
import { ServiceSelection } from "@/components/booking/ServiceSelection";
import { ProfessionalSelection } from "@/components/booking/ProfessionalSelection";
import { DateTimeSelection } from "@/components/booking/DateTimeSelection";
import { ClientForm, ClientFormData } from "@/components/booking/ClientForm";
import { BookingConfirmation } from "@/components/booking/BookingConfirmation";
import { useToast } from "@/hooks/use-toast";
import { Service, Professional } from "@/types/booking";
import { 
  mockEstablishmentData, 
  mockServicesData, 
  mockProfessionalsData,
  mockExistingAppointments 
} from "@/data/mockBookingData";
import { formatWhatsAppLink } from "@/utils/bookingUtils";

const STEPS = ["Serviço", "Profissional", "Data/Hora", "Dados", "Confirmação"];

export default function Agendar() {
  const { slug } = useParams<{ slug: string }>();
  const { toast } = useToast();

  const [currentStep, setCurrentStep] = useState(0);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [clientData, setClientData] = useState<ClientFormData | null>(null);
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // Verificar se o estabelecimento existe (mock - depois será buscado do banco)
  const establishment = slug === mockEstablishmentData.slug ? mockEstablishmentData : null;

  if (!establishment) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <div className="text-center space-y-4">
          <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
            <Calendar className="h-8 w-8 text-destructive" />
          </div>
          <h1 className="text-2xl font-bold text-foreground">
            Estabelecimento não encontrado
          </h1>
          <p className="text-muted-foreground">
            O link que você acessou não corresponde a nenhum estabelecimento.
          </p>
          <Link to="/">
            <Button variant="outline">Voltar ao início</Button>
          </Link>
        </div>
      </div>
    );
  }

  const canProceed = () => {
    switch (currentStep) {
      case 0:
        return !!selectedService;
      case 1:
        return !!selectedProfessional;
      case 2:
        return !!selectedDate && !!selectedTime;
      case 3:
        return !!clientData;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
    // Limpa profissional selecionado se ele não realizar o novo serviço
    if (selectedProfessional) {
      const canDoService = service.professionalIds?.includes(selectedProfessional.id) ?? true;
      if (!canDoService) {
        setSelectedProfessional(null);
      }
    }
  };

  const handleClientFormSubmit = (data: ClientFormData) => {
    setClientData(data);
    handleNext();
  };

  const handleConfirmBooking = async () => {
    setIsLoading(true);

    // Simular chamada de API
    await new Promise((resolve) => setTimeout(resolve, 1500));

    setIsConfirmed(true);
    setIsLoading(false);

    toast({
      title: "Agendamento confirmado!",
      description: "Você receberá uma confirmação por e-mail.",
    });
  };

  const handleNewBooking = () => {
    setCurrentStep(0);
    setSelectedService(null);
    setSelectedProfessional(null);
    setSelectedDate(null);
    setSelectedTime(null);
    setClientData(null);
    setIsConfirmed(false);
  };

  const getBookingDetails = () => ({
    service: selectedService!,
    professional: selectedProfessional!,
    date: selectedDate!,
    time: selectedTime!,
    client: {
      name: clientData!.name,
      phone: clientData!.phone,
      email: clientData!.email,
      notes: clientData?.notes,
    },
  });

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header personalizado do estabelecimento */}
      <BookingHeader establishment={establishment} />

      <main className="flex-1 max-w-2xl mx-auto w-full px-4 py-6">
        {/* Progress */}
        {!isConfirmed && (
          <BookingProgress currentStep={currentStep} steps={STEPS} />
        )}

        {/* Content */}
        <div className="mt-6">
          {currentStep === 0 && (
            <ServiceSelection
              services={mockServicesData}
              selectedService={selectedService}
              onSelect={handleServiceSelect}
            />
          )}

          {currentStep === 1 && (
            <ProfessionalSelection
              professionals={mockProfessionalsData}
              selectedService={selectedService}
              selectedProfessional={selectedProfessional}
              onSelect={setSelectedProfessional}
            />
          )}

          {currentStep === 2 && selectedService && selectedProfessional && (
            <DateTimeSelection
              selectedDate={selectedDate}
              selectedTime={selectedTime}
              onDateSelect={setSelectedDate}
              onTimeSelect={setSelectedTime}
              establishment={establishment}
              professional={selectedProfessional}
              service={selectedService}
              existingAppointments={mockExistingAppointments}
            />
          )}

          {currentStep === 3 && (
            <ClientForm
              onSubmit={handleClientFormSubmit}
              defaultValues={clientData || undefined}
            />
          )}

          {currentStep === 4 && clientData && (
            <BookingConfirmation
              booking={getBookingDetails()}
              isConfirmed={isConfirmed}
            />
          )}
        </div>

        {/* Navigation buttons */}
        {!isConfirmed && (
          <div className="mt-8 flex items-center justify-between gap-4">
            {currentStep > 0 ? (
              <Button variant="outline" onClick={handleBack}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Voltar
              </Button>
            ) : (
              <div />
            )}

            {currentStep < 3 && (
              <Button onClick={handleNext} disabled={!canProceed()}>
                Continuar
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            )}

            {currentStep === 3 && (
              <Button type="submit" form="client-form">
                Revisar
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            )}

            {currentStep === 4 && (
              <Button
                onClick={handleConfirmBooking}
                disabled={isLoading}
                className="min-w-[140px]"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Confirmando...
                  </>
                ) : (
                  "Confirmar Agendamento"
                )}
              </Button>
            )}
          </div>
        )}

        {/* New booking button after confirmation */}
        {isConfirmed && (
          <div className="mt-8 space-y-4">
            <div className="text-center">
              <Button variant="outline" onClick={handleNewBooking}>
                Fazer novo agendamento
              </Button>
            </div>
            
            {/* WhatsApp CTA */}
            {establishment.whatsapp && (
              <div className="text-center">
                <a
                  href={formatWhatsAppLink(
                    establishment.whatsapp,
                    `Olá! Acabei de agendar um horário na ${establishment.name} para ${selectedService?.name} no dia ${selectedDate?.toLocaleDateString('pt-BR')} às ${selectedTime}.`
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Dúvidas? Entre em contato pelo WhatsApp
                </a>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="py-6 text-center text-sm text-muted-foreground">
        <p>
          Agendamento online por{" "}
          <span className="font-medium text-primary">AgendaFácil</span>
        </p>
      </footer>
    </div>
  );
}
