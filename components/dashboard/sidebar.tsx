"use client";

import { Sidebar } from "@/components/ui/sidebar";
import {
  IconBooks,
  IconClipboardList,
  IconFolder,
  IconInfoCircle,
  IconLayoutDashboard,
  IconLogout,
  IconMail,
  IconSettings,
  IconTrash,
} from "@tabler/icons-react";

const defaultOpenGroups = ["dashboard", "disciplinas", "tarefas", "arquivos"];

export function DashboardSidebar() {
  return (
    <Sidebar.Root defaultOpenGroups={defaultOpenGroups}>
      <Sidebar.Header />

      <Sidebar.Body>
        <Sidebar.Group id="dashboard" label="Dashboard" icon={IconLayoutDashboard}>
          <Sidebar.Item href="/dashboard/visao-hoje">Visão hoje</Sidebar.Item>
          <Sidebar.Item href="/dashboard/estatisticas">Estatísticas</Sidebar.Item>
        </Sidebar.Group>

        <Sidebar.Group id="disciplinas" label="Disciplinas" icon={IconBooks}>
          <Sidebar.Item href="/disciplinas">Todas as matérias</Sidebar.Item>
          <Sidebar.Item href="/disciplinas/calculadora-media">Calculadora média</Sidebar.Item>
          <Sidebar.Item href="/disciplinas/faltas">Registro de faltas</Sidebar.Item>
        </Sidebar.Group>

        <Sidebar.Group id="tarefas" label="Tarefas e prazos" icon={IconClipboardList}>
          <Sidebar.Item href="/tarefas/pendencias" badgeIcon={IconInfoCircle}>
            Minhas pendências
          </Sidebar.Item>
          <Sidebar.Item href="/tarefas/calendario">Calendário unificado</Sidebar.Item>
        </Sidebar.Group>

        <Sidebar.Group id="arquivos" label="Central de arquivos" icon={IconFolder}>
          <Sidebar.Item href="/arquivos/materiais">Materiais</Sidebar.Item>
          <Sidebar.Item href="/arquivos/atalhos">Atalhos</Sidebar.Item>
          <Sidebar.Item href="/arquivos/inbox" badgeIcon={IconMail}>
            Caixa de entrada
          </Sidebar.Item>
        </Sidebar.Group>
      </Sidebar.Body>

      <Sidebar.Footer>
        <Sidebar.FooterItem icon={IconSettings}>Configurações</Sidebar.FooterItem>
        <Sidebar.FooterItem icon={IconTrash}>Lixeira</Sidebar.FooterItem>
        <Sidebar.FooterItem icon={IconLogout} variant="danger">
          Sair
        </Sidebar.FooterItem>
      </Sidebar.Footer>
    </Sidebar.Root>
  );
}
