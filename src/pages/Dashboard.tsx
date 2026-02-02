import { DashboardLayout } from "@/components/layout/DashboardLayout";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { AppointmentsList } from "@/components/dashboard/AppointmentsList";
import { CalendarCheck, Users, Clock, TrendingUp } from "lucide-react";

export default function Dashboard() {
  return (
    <DashboardLayout
      title="Dashboard"
      description="Visão geral dos seus agendamentos"
    >
      <div className="space-y-6 animate-fade-in">
        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatsCard
            title="Agendamentos Hoje"
            value={12}
            description="3 confirmados, 2 pendentes"
            icon={CalendarCheck}
            variant="primary"
            trend={{ value: 12, isPositive: true }}
          />
          <StatsCard
            title="Clientes Atendidos"
            value={156}
            description="Este mês"
            icon={Users}
            variant="success"
            trend={{ value: 8, isPositive: true }}
          />
          <StatsCard
            title="Taxa de Ocupação"
            value="78%"
            description="Meta: 85%"
            icon={TrendingUp}
            variant="info"
          />
          <StatsCard
            title="Tempo Médio"
            value="45min"
            description="Por atendimento"
            icon={Clock}
            variant="warning"
          />
        </div>

        {/* Appointments List */}
        <AppointmentsList />
      </div>
    </DashboardLayout>
  );
}
