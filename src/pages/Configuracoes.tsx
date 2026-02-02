import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Json } from "@/integrations/supabase/types";
import { Loader2, Save, Building2, Clock, Palette } from "lucide-react";

const establishmentSchema = z.object({
  name: z.string().min(2, "Nome deve ter pelo menos 2 caracteres"),
  slug: z.string().min(2, "Slug deve ter pelo menos 2 caracteres").regex(/^[a-z0-9-]+$/, "Slug deve conter apenas letras minúsculas, números e hífens"),
  description: z.string().optional(),
  phone: z.string().optional(),
  whatsapp: z.string().optional(),
  email: z.string().email("Email inválido").optional().or(z.literal("")),
  address: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  zip_code: z.string().optional(),
  primary_color: z.string().optional(),
});

type EstablishmentFormData = z.infer<typeof establishmentSchema>;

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

export default function Configuracoes() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [establishmentId, setEstablishmentId] = useState<string | null>(null);
  const [schedule, setSchedule] = useState<WeekSchedule>(defaultSchedule);

  const form = useForm<EstablishmentFormData>({
    resolver: zodResolver(establishmentSchema),
    defaultValues: {
      name: "",
      slug: "",
      description: "",
      phone: "",
      whatsapp: "",
      email: "",
      address: "",
      city: "",
      state: "",
      zip_code: "",
      primary_color: "#22c55e",
    },
  });

  useEffect(() => {
    async function loadEstablishment() {
      if (!user) return;

      try {
        const { data, error } = await supabase
          .from("establishments")
          .select("*")
          .eq("owner_id", user.id)
          .maybeSingle();

        if (error) throw error;

        if (data) {
          setEstablishmentId(data.id);
          form.reset({
            name: data.name || "",
            slug: data.slug || "",
            description: data.description || "",
            phone: data.phone || "",
            whatsapp: data.whatsapp || "",
            email: data.email || "",
            address: data.address || "",
            city: data.city || "",
            state: data.state || "",
            zip_code: data.zip_code || "",
            primary_color: data.primary_color || "#22c55e",
          });
          
          if (data.schedule) {
            const scheduleData = data.schedule as unknown as WeekSchedule;
            setSchedule({ ...defaultSchedule, ...scheduleData });
          }
        }
      } catch (error) {
        console.error("Erro ao carregar estabelecimento:", error);
        toast({
          variant: "destructive",
          title: "Erro",
          description: "Não foi possível carregar os dados do estabelecimento.",
        });
      } finally {
        setIsLoading(false);
      }
    }

    loadEstablishment();
  }, [user, form, toast]);

  const handleScheduleChange = (day: keyof WeekSchedule, field: keyof DaySchedule, value: string | boolean) => {
    setSchedule((prev) => ({
      ...prev,
      [day]: {
        ...prev[day],
        [field]: value,
      },
    }));
  };

  const onSubmit = async (data: EstablishmentFormData) => {
    if (!user) return;

    setIsSaving(true);
    try {
      const scheduleJson = JSON.parse(JSON.stringify(schedule)) as Json;
      const establishmentData = {
        ...data,
        schedule: scheduleJson,
        owner_id: user.id,
      };

      if (establishmentId) {
        const { error } = await supabase
          .from("establishments")
          .update(establishmentData)
          .eq("id", establishmentId);

        if (error) throw error;
      } else {
        const { data: newEstablishment, error } = await supabase
          .from("establishments")
          .insert({
            name: data.name,
            slug: data.slug,
            description: data.description,
            phone: data.phone,
            whatsapp: data.whatsapp,
            email: data.email,
            address: data.address,
            city: data.city,
            state: data.state,
            zip_code: data.zip_code,
            primary_color: data.primary_color,
            schedule: scheduleJson,
            owner_id: user.id,
          })
          .select()
          .single();

        if (error) throw error;
        setEstablishmentId(newEstablishment.id);
      }

      toast({
        title: "Sucesso!",
        description: "Configurações salvas com sucesso.",
      });
    } catch (error: any) {
      console.error("Erro ao salvar:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: error.message || "Não foi possível salvar as configurações.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const saveSchedule = async () => {
    if (!establishmentId) {
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Salve os dados gerais primeiro.",
      });
      return;
    }

    setIsSaving(true);
    try {
      const scheduleJson = JSON.parse(JSON.stringify(schedule)) as Json;
      const { error } = await supabase
        .from("establishments")
        .update({ schedule: scheduleJson })
        .eq("id", establishmentId);

      if (error) throw error;

      toast({
        title: "Sucesso!",
        description: "Horários salvos com sucesso.",
      });
    } catch (error: any) {
      console.error("Erro ao salvar horários:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: error.message || "Não foi possível salvar os horários.",
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <DashboardLayout>
        <div className="flex h-96 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Configurações</h1>
          <p className="text-muted-foreground">
            Gerencie as informações do seu estabelecimento
          </p>
        </div>

        <Tabs defaultValue="geral" className="space-y-6">
          <TabsList>
            <TabsTrigger value="geral" className="gap-2">
              <Building2 className="h-4 w-4" />
              Dados Gerais
            </TabsTrigger>
            <TabsTrigger value="horarios" className="gap-2">
              <Clock className="h-4 w-4" />
              Horários
            </TabsTrigger>
            <TabsTrigger value="aparencia" className="gap-2">
              <Palette className="h-4 w-4" />
              Aparência
            </TabsTrigger>
          </TabsList>

          <TabsContent value="geral">
            <Card>
              <CardHeader>
                <CardTitle>Informações do Estabelecimento</CardTitle>
                <CardDescription>
                  Configure os dados básicos e de contato do seu negócio
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <div className="grid gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name="name"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Nome do Estabelecimento</FormLabel>
                            <FormControl>
                              <Input placeholder="Meu Salão" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="slug"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Slug (URL)</FormLabel>
                            <FormControl>
                              <Input placeholder="meu-salao" {...field} />
                            </FormControl>
                            <FormDescription>
                              URL: /agendar/{field.value || "seu-slug"}
                            </FormDescription>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="description"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Descrição</FormLabel>
                          <FormControl>
                            <Textarea
                              placeholder="Descreva seu estabelecimento..."
                              className="min-h-24"
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="grid gap-4 md:grid-cols-2">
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
                        name="whatsapp"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>WhatsApp</FormLabel>
                            <FormControl>
                              <Input placeholder="(11) 99999-9999" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="contato@exemplo.com" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <div className="space-y-4">
                      <h4 className="font-medium">Endereço</h4>
                      <FormField
                        control={form.control}
                        name="address"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Rua e Número</FormLabel>
                            <FormControl>
                              <Input placeholder="Rua Exemplo, 123" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid gap-4 md:grid-cols-3">
                        <FormField
                          control={form.control}
                          name="city"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Cidade</FormLabel>
                              <FormControl>
                                <Input placeholder="São Paulo" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="state"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Estado</FormLabel>
                              <FormControl>
                                <Input placeholder="SP" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="zip_code"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>CEP</FormLabel>
                              <FormControl>
                                <Input placeholder="00000-000" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>

                    <div className="flex justify-end">
                      <Button type="submit" disabled={isSaving}>
                        {isSaving ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="mr-2 h-4 w-4" />
                        )}
                        Salvar Alterações
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="horarios">
            <Card>
              <CardHeader>
                <CardTitle>Horários de Funcionamento</CardTitle>
                <CardDescription>
                  Defina os dias e horários de atendimento do seu estabelecimento
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {(Object.keys(dayLabels) as (keyof WeekSchedule)[]).map((day) => (
                  <div
                    key={day}
                    className="flex flex-col gap-4 rounded-lg border p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <Switch
                        checked={schedule[day].isOpen}
                        onCheckedChange={(checked) =>
                          handleScheduleChange(day, "isOpen", checked)
                        }
                      />
                      <Label className="w-32 font-medium">{dayLabels[day]}</Label>
                    </div>
                    {schedule[day].isOpen ? (
                      <div className="flex items-center gap-2">
                        <Input
                          type="time"
                          value={schedule[day].start}
                          onChange={(e) =>
                            handleScheduleChange(day, "start", e.target.value)
                          }
                          className="w-32"
                        />
                        <span className="text-muted-foreground">até</span>
                        <Input
                          type="time"
                          value={schedule[day].end}
                          onChange={(e) =>
                            handleScheduleChange(day, "end", e.target.value)
                          }
                          className="w-32"
                        />
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Fechado</span>
                    )}
                  </div>
                ))}
                <div className="flex justify-end pt-4">
                  <Button onClick={saveSchedule} disabled={isSaving}>
                    {isSaving ? (
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="mr-2 h-4 w-4" />
                    )}
                    Salvar Horários
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="aparencia">
            <Card>
              <CardHeader>
                <CardTitle>Personalização</CardTitle>
                <CardDescription>
                  Personalize a aparência da página de agendamento
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                      control={form.control}
                      name="primary_color"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Cor Principal</FormLabel>
                          <FormControl>
                            <div className="flex items-center gap-4">
                              <Input
                                type="color"
                                className="h-12 w-20 cursor-pointer p-1"
                                {...field}
                              />
                              <Input
                                type="text"
                                placeholder="#22c55e"
                                className="max-w-32"
                                {...field}
                              />
                              <div
                                className="h-12 w-12 rounded-lg border"
                                style={{ backgroundColor: field.value }}
                              />
                            </div>
                          </FormControl>
                          <FormDescription>
                            Esta cor será usada nos botões e elementos principais da página de agendamento
                          </FormDescription>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <div className="flex justify-end">
                      <Button type="submit" disabled={isSaving}>
                        {isSaving ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <Save className="mr-2 h-4 w-4" />
                        )}
                        Salvar Alterações
                      </Button>
                    </div>
                  </form>
                </Form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
