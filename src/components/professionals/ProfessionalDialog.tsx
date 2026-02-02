import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { Json } from "@/integrations/supabase/types";
import { Loader2, User, Clock, Scissors } from "lucide-react";

const professionalSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  phone: z.string().optional(),
  is_active: z.boolean(),
});

type ProfessionalFormData = z.infer<typeof professionalSchema>;

interface DaySchedule {
  isOpen: boolean;
  start: string;
  end: string;
}

interface WeekSchedule {
  monday: DaySchedule;
  tuesday: DaySchedule;
  wednesday: DaySchedule;
  thursday: DaySchedule;
  friday: DaySchedule;
  saturday: DaySchedule;
  sunday: DaySchedule;
}

const defaultSchedule: WeekSchedule = {
  monday: { isOpen: true, start: "09:00", end: "18:00" },
  tuesday: { isOpen: true, start: "09:00", end: "18:00" },
  wednesday: { isOpen: true, start: "09:00", end: "18:00" },
  thursday: { isOpen: true, start: "09:00", end: "18:00" },
  friday: { isOpen: true, start: "09:00", end: "18:00" },
  saturday: { isOpen: true, start: "09:00", end: "13:00" },
  sunday: { isOpen: false, start: "09:00", end: "18:00" },
};

const dayLabels: Record<keyof WeekSchedule, string> = {
  monday: "Segunda-feira",
  tuesday: "Terça-feira",
  wednesday: "Quarta-feira",
  thursday: "Quinta-feira",
  friday: "Sexta-feira",
  saturday: "Sábado",
  sunday: "Domingo",
};

interface Service {
  id: string;
  name: string;
}

interface Professional {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  avatar_url: string | null;
  is_active: boolean;
  schedule: Record<string, unknown> | null;
  establishment_id: string;
}

interface ProfessionalDialogProps {
  open: boolean;
  onClose: () => void;
  onSave: () => void;
  professional: Professional | null;
  establishmentId: string;
  services: Service[];
  selectedServiceIds: string[];
}

export function ProfessionalDialog({
  open,
  onClose,
  onSave,
  professional,
  establishmentId,
  services,
  selectedServiceIds,
}: ProfessionalDialogProps) {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [schedule, setSchedule] = useState<WeekSchedule>(defaultSchedule);
  const [selectedServices, setSelectedServices] = useState<string[]>([]);

  const form = useForm<ProfessionalFormData>({
    resolver: zodResolver(professionalSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      is_active: true,
    },
  });

  useEffect(() => {
    if (professional) {
      form.reset({
        name: professional.name || "",
        email: professional.email || "",
        phone: professional.phone || "",
        is_active: professional.is_active ?? true,
      });
      if (professional.schedule) {
        setSchedule({ ...defaultSchedule, ...(professional.schedule as unknown as WeekSchedule) });
      } else {
        setSchedule(defaultSchedule);
      }
      setSelectedServices(selectedServiceIds);
    } else {
      form.reset({
        name: "",
        email: "",
        phone: "",
        is_active: true,
      });
      setSchedule(defaultSchedule);
      setSelectedServices([]);
    }
  }, [professional, selectedServiceIds, form]);

  const handleScheduleChange = (
    day: keyof WeekSchedule,
    field: keyof DaySchedule,
    value: string | boolean
  ) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value,
      },
    }));
  };

  const handleServiceToggle = (serviceId: string) => {
    setSelectedServices((prev) =>
      prev.includes(serviceId)
        ? prev.filter((id) => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const onSubmit = async (data: ProfessionalFormData) => {
    setIsSaving(true);
    try {
      const scheduleJson = JSON.parse(JSON.stringify(schedule)) as Json;
      const professionalData = {
        name: data.name,
        email: data.email || null,
        phone: data.phone || null,
        is_active: data.is_active,
        schedule: scheduleJson,
        establishment_id: establishmentId,
      };

      let professionalId: string;

      if (professional) {
        const { error } = await supabase
          .from("professionals")
          .update(professionalData)
          .eq("id", professional.id);

        if (error) throw error;
        professionalId = professional.id;
      } else {
        const { data: newProfessional, error } = await supabase
          .from("professionals")
          .insert(professionalData)
          .select()
          .single();

        if (error) throw error;
        professionalId = newProfessional.id;
      }

      // Update professional services
      // First, delete existing relationships
      await supabase
        .from("professional_services")
        .delete()
        .eq("professional_id", professionalId);

      // Then insert new ones
      if (selectedServices.length > 0) {
        const serviceRelations = selectedServices.map((serviceId) => ({
          professional_id: professionalId,
          service_id: serviceId,
        }));

        const { error: servicesError } = await supabase
          .from("professional_services")
          .insert(serviceRelations);

        if (servicesError) throw servicesError;
      }

      toast({
        title: "Sucesso!",
        description: professional
          ? "Profissional atualizado com sucesso."
          : "Profissional criado com sucesso.",
      });
      onSave();
    } catch (error: any) {
      console.error("Erro ao salvar:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: error.message || "Não foi possível salvar o profissional.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {professional ? "Editar Profissional" : "Novo Profissional"}
          </DialogTitle>
          <DialogDescription>
            {professional
              ? "Atualize as informações do profissional"
              : "Preencha os dados para cadastrar um novo profissional"}
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="dados" className="mt-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="dados" className="gap-2">
              <User className="h-4 w-4" />
              Dados
            </TabsTrigger>
            <TabsTrigger value="servicos" className="gap-2">
              <Scissors className="h-4 w-4" />
              Serviços
            </TabsTrigger>
            <TabsTrigger value="horarios" className="gap-2">
              <Clock className="h-4 w-4" />
              Horários
            </TabsTrigger>
          </TabsList>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <TabsContent value="dados" className="space-y-4 mt-4">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome</FormLabel>
                      <FormControl>
                        <Input placeholder="Nome do profissional" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="email@exemplo.com"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefone</FormLabel>
                      <FormControl>
                        <Input placeholder="(11) 99999-9999" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="is_active"
                  render={({ field }) => (
                    <FormItem className="flex items-center justify-between rounded-lg border p-4">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Ativo</FormLabel>
                        <p className="text-sm text-muted-foreground">
                          Profissionais inativos não aparecem na página de agendamento
                        </p>
                      </div>
                      <FormControl>
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </TabsContent>

              <TabsContent value="servicos" className="space-y-4 mt-4">
                <p className="text-sm text-muted-foreground">
                  Selecione os serviços que este profissional pode realizar:
                </p>
                {services.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    Nenhum serviço cadastrado. Cadastre serviços primeiro.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {services.map((service) => (
                      <div
                        key={service.id}
                        className="flex items-center space-x-3 rounded-lg border p-4"
                      >
                        <Checkbox
                          id={service.id}
                          checked={selectedServices.includes(service.id)}
                          onCheckedChange={() => handleServiceToggle(service.id)}
                        />
                        <Label
                          htmlFor={service.id}
                          className="flex-1 cursor-pointer font-normal"
                        >
                          {service.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="horarios" className="space-y-4 mt-4">
                <p className="text-sm text-muted-foreground">
                  Defina os horários de trabalho deste profissional:
                </p>
                {(Object.keys(dayLabels) as (keyof WeekSchedule)[]).map((day) => (
                  <div
                    key={day}
                    className="flex flex-col gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-3">
                      <Switch
                        checked={schedule[day].isOpen}
                        onCheckedChange={(checked) =>
                          handleScheduleChange(day, "isOpen", checked)
                        }
                      />
                      <Label className="w-28 text-sm font-medium">
                        {dayLabels[day]}
                      </Label>
                    </div>
                    {schedule[day].isOpen ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="time"
                          value={schedule[day].start}
                          onChange={(e) =>
                            handleScheduleChange(day, "start", e.target.value)
                          }
                          className="w-28"
                        />
                        <span className="text-sm text-muted-foreground">até</span>
                        <Input
                          type="time"
                          value={schedule[day].end}
                          onChange={(e) =>
                            handleScheduleChange(day, "end", e.target.value)
                          }
                          className="w-28"
                        />
                      </div>
                    ) : (
                      <span className="text-sm text-muted-foreground">Folga</span>
                    )}
                  </div>
                ))}
              </TabsContent>

              <div className="flex justify-end gap-2 mt-6 pt-4 border-t">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancelar
                </Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  {professional ? "Salvar Alterações" : "Criar Profissional"}
                </Button>
              </div>
            </form>
          </Form>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
