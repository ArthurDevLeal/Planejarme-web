"use client";

import { TrialBadge } from "@/components/dashboard/upgrade/trial-badge";
import { Logo } from "@/components/ui/logo";
import { Sidebar } from "@/components/ui/sidebar";
import { useSignOut } from "@/hooks/use-auth";
import { useBilling } from "@/hooks/use-user";
import {
  IconBooks,
  IconCalculator,
  IconCalendar,
  IconCalendarX,
  IconChartBar,
  IconChecklist,
  IconCards,
  IconClipboardCheck,
  IconFolder,
  IconGift,
  IconHome,
  IconInbox,
  IconLink,
  IconLogout,
  IconSettings,
  IconShieldCheck,
  IconTrash,
  IconUsers,
} from "@tabler/icons-react";

export function DashboardSidebar() {
  const { signOut } = useSignOut();
  const { billing } = useBilling();

  return (
    <Sidebar.Root>
      <Sidebar.Header>
        <Logo size="sm" variant="compact" />
        <TrialBadge />
      </Sidebar.Header>

      <Sidebar.Body>
        <Sidebar.Group label="Início">
          <Sidebar.Item href="/dashboard/visao-hoje" icon={IconHome}>Visão hoje</Sidebar.Item>
          <Sidebar.Item href="/dashboard/estatisticas" icon={IconChartBar}>Estatísticas</Sidebar.Item>
        </Sidebar.Group>

        <Sidebar.Group label="Disciplinas">
          <Sidebar.Item href="/dashboard/disciplinas" icon={IconBooks}>Minhas disciplinas</Sidebar.Item>
          <Sidebar.Item href="/dashboard/calculadora-media" icon={IconCalculator}>Calculadora média</Sidebar.Item>
          <Sidebar.Item href="/dashboard/faltas" icon={IconCalendarX}>Registro de faltas</Sidebar.Item>
          <Sidebar.Item href="/dashboard/simulados" icon={IconClipboardCheck}>Simulados</Sidebar.Item>
          <Sidebar.Item href="/dashboard/flashcards" icon={IconCards}>Flashcards</Sidebar.Item>
        </Sidebar.Group>

        <Sidebar.Group label="Tarefas e prazos">
          <Sidebar.Item href="/dashboard/tarefas/pendencias" icon={IconChecklist}>Minhas pendências</Sidebar.Item>
          <Sidebar.Item href="/dashboard/tarefas/calendario" icon={IconCalendar}>Calendário unificado</Sidebar.Item>
        </Sidebar.Group>

        <Sidebar.Group label="Central de arquivos">
          <Sidebar.Item href="/dashboard/arquivos" icon={IconFolder}>Meus arquivos</Sidebar.Item>
          <Sidebar.Item href="/dashboard/arquivos/compartilhados" icon={IconUsers}>Compartilhados</Sidebar.Item>
          <Sidebar.Item href="/dashboard/arquivos/atalhos" icon={IconLink}>Atalhos</Sidebar.Item>
          <Sidebar.Item href="/dashboard/arquivos/inbox" icon={IconInbox}>Caixa de entrada</Sidebar.Item>
        </Sidebar.Group>
      </Sidebar.Body>

      <Sidebar.Footer>
        <Sidebar.Item href="/dashboard/configuracoes" icon={IconSettings}>Configurações</Sidebar.Item>
        <Sidebar.Item href="/dashboard/lixeira" icon={IconTrash}>Lixeira</Sidebar.Item>
        <Sidebar.Item href="/dashboard/afiliados" icon={IconGift}>Afiliados</Sidebar.Item>
        {billing?.isAdmin && <Sidebar.Item href="/dashboard/admin/afiliados" icon={IconShieldCheck}>Admin</Sidebar.Item>}
        <Sidebar.Action icon={IconLogout} onClick={() => void signOut()}>Sair</Sidebar.Action>
      </Sidebar.Footer>
    </Sidebar.Root>
  );
}
