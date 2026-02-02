import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { Loader2, Plus, UserCircle, Pencil, Trash2 } from "lucide-react";
import { ProfessionalDialog } from "@/components/professionals/ProfessionalDialog";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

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

interface Service {
  id: string;
  name: string;
}

export default function Profissionais() {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [professionalServices, setProfessionalServices] = useState<Record<string, string[]>>({});
  const [establishmentId, setEstablishmentId] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingProfessional, setEditingProfessional] = useState<Professional | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [professionalToDelete, setProfessionalToDelete] = useState<Professional | null>(null);

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    if (!user) return;

    try {
      // First get the establishment
      const { data: establishment, error: estError } = await supabase
        .from("establishments")
        .select("id")
        .eq("owner_id", user.id)
        .maybeSingle();

      if (estError) throw estError;

      if (!establishment) {
        setIsLoading(false);
        return;
      }

      setEstablishmentId(establishment.id);

      // Load professionals, services and their relationships in parallel
      const [professionalsResult, servicesResult, professionalServicesResult] = await Promise.all([
        supabase
          .from("professionals")
          .select("*")
          .eq("establishment_id", establishment.id)
          .order("name"),
        supabase
          .from("services")
          .select("id, name")
          .eq("establishment_id", establishment.id)
          .eq("is_active", true)
          .order("name"),
        supabase
          .from("professional_services")
          .select("professional_id, service_id"),
      ]);

      if (professionalsResult.error) throw professionalsResult.error;
      if (servicesResult.error) throw servicesResult.error;
      if (professionalServicesResult.error) throw professionalServicesResult.error;

      setProfessionals(professionalsResult.data as Professional[]);
      setServices(servicesResult.data || []);

      // Build professional services map
      const psMap: Record<string, string[]> = {};
      for (const ps of professionalServicesResult.data || []) {
        if (!psMap[ps.professional_id]) {
          psMap[ps.professional_id] = [];
        }
        psMap[ps.professional_id].push(ps.service_id);
      }
      setProfessionalServices(psMap);
    } catch (error) {
      console.error("Erro ao carregar dados:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: "Não foi possível carregar os profissionais.",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (professional?: Professional) => {
    setEditingProfessional(professional || null);
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingProfessional(null);
  };

  const handleSave = async () => {
    handleCloseDialog();
    await loadData();
  };

  const handleDeleteClick = (professional: Professional) => {
    setProfessionalToDelete(professional);
    setDeleteDialogOpen(true);
  };

  const handleDelete = async () => {
    if (!professionalToDelete) return;

    try {
      const { error } = await supabase
        .from("professionals")
        .delete()
        .eq("id", professionalToDelete.id);

      if (error) throw error;

      toast({
        title: "Sucesso!",
        description: "Profissional excluído com sucesso.",
      });
      await loadData();
    } catch (error: any) {
      console.error("Erro ao excluir:", error);
      toast({
        variant: "destructive",
        title: "Erro",
        description: error.message || "Não foi possível excluir o profissional.",
      });
    } finally {
      setDeleteDialogOpen(false);
      setProfessionalToDelete(null);
    }
  };

  const getServiceNames = (professionalId: string) => {
    const serviceIds = professionalServices[professionalId] || [];
    return services
      .filter((s) => serviceIds.includes(s.id))
      .map((s) => s.name);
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

  if (!establishmentId) {
    return (
      <DashboardLayout>
        <div className="flex h-96 flex-col items-center justify-center gap-4">
          <UserCircle className="h-16 w-16 text-muted-foreground" />
          <p className="text-muted-foreground">
            Configure seu estabelecimento primeiro em Configurações.
          </p>
          <Button onClick={() => window.location.href = "/configuracoes"}>
            Ir para Configurações
          </Button>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Profissionais</h1>
            <p className="text-muted-foreground">
              Gerencie os profissionais do seu estabelecimento
            </p>
          </div>
          <Button onClick={() => handleOpenDialog()}>
            <Plus className="mr-2 h-4 w-4" />
            Novo Profissional
          </Button>
        </div>

        {professionals.length === 0 ? (
          <Card>
            <CardContent className="flex h-64 flex-col items-center justify-center gap-4">
              <UserCircle className="h-16 w-16 text-muted-foreground" />
              <p className="text-muted-foreground">
                Nenhum profissional cadastrado ainda.
              </p>
              <Button onClick={() => handleOpenDialog()}>
                <Plus className="mr-2 h-4 w-4" />
                Adicionar Profissional
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {professionals.map((professional) => (
              <Card key={professional.id} className="relative">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={professional.avatar_url || undefined} />
                      <AvatarFallback className="bg-primary/10 text-primary text-xl">
                        {professional.name.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{professional.name}</h3>
                        <Badge variant={professional.is_active ? "default" : "secondary"}>
                          {professional.is_active ? "Ativo" : "Inativo"}
                        </Badge>
                      </div>
                      {professional.email && (
                        <p className="text-sm text-muted-foreground">{professional.email}</p>
                      )}
                      {professional.phone && (
                        <p className="text-sm text-muted-foreground">{professional.phone}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-sm font-medium text-muted-foreground mb-2">Serviços:</p>
                    <div className="flex flex-wrap gap-1">
                      {getServiceNames(professional.id).length > 0 ? (
                        getServiceNames(professional.id).map((name) => (
                          <Badge key={name} variant="outline" className="text-xs">
                            {name}
                          </Badge>
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">Nenhum serviço vinculado</span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => handleOpenDialog(professional)}
                    >
                      <Pencil className="mr-2 h-4 w-4" />
                      Editar
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => handleDeleteClick(professional)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      <ProfessionalDialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        onSave={handleSave}
        professional={editingProfessional}
        establishmentId={establishmentId}
        services={services}
        selectedServiceIds={editingProfessional ? professionalServices[editingProfessional.id] || [] : []}
      />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir Profissional</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir {professionalToDelete?.name}? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </DashboardLayout>
  );
}
