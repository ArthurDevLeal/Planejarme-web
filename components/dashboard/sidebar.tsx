"use client";

import { useRouter } from "next/navigation";
import { Sidebar } from "@/components/ui/sidebar";
import { useSignOut } from "@/hooks/use-auth";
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
  const { signOut } = useSignOut();
  const router = useRouter();

  return (
    <Sidebar.Root defaultOpenGroups={defaultOpenGroups}>
      <Sidebar.Header />

      <Sidebar.Body>
        <Sidebar.Group id="dashboard" label="Dashboard" icon={IconLayoutDashboard}>
          <Sidebar.Item href="/dashboard/visao-hoje">Visão hoje</Sidebar.Item>
          <Sidebar.Item href="/dashboard/estatisticas">Estatísticas</Sidebar.Item>
        </Sidebar.Group>

        <Sidebar.Group id="disciplinas" label="Disciplinas" icon={IconBooks}>
          <Sidebar.Item href="/dashboard/disciplinas">Minhas disciplinas</Sidebar.Item>
          <Sidebar.Item href="/dashboard/calculadora-media">Calculadora média</Sidebar.Item>
          <Sidebar.Item href="/dashboard/faltas">Registro de faltas</Sidebar.Item>
        </Sidebar.Group>

        <Sidebar.Group id="tarefas" label="Tarefas e prazos" icon={IconClipboardList}>
          <Sidebar.Item href="/dashboard/tarefas/pendencias" badgeIcon={IconInfoCircle}>
            Minhas pendências
          </Sidebar.Item>
          <Sidebar.Item href="/dashboard/tarefas/calendario">Calendário unificado</Sidebar.Item>
        </Sidebar.Group>

        <Sidebar.Group id="arquivos" label="Central de arquivos" icon={IconFolder}>
          <Sidebar.Item href="/dashboard/arquivos/visao-geral">Visão geral</Sidebar.Item>
          <Sidebar.Item href="/dashboard/arquivos/materiais">Materiais</Sidebar.Item>
          <Sidebar.Item href="/dashboard/arquivos/atalhos">Atalhos</Sidebar.Item>
          <Sidebar.Item href="/dashboard/arquivos/inbox" badgeIcon={IconMail}>
            Caixa de entrada
          </Sidebar.Item>
        </Sidebar.Group>
      </Sidebar.Body>

      <Sidebar.Footer>
        <Sidebar.FooterItem icon={IconSettings} onClick={() => router.push("/dashboard/configuracoes")}>
          Configurações
        </Sidebar.FooterItem>
        <Sidebar.FooterItem icon={IconTrash} onClick={() => router.push("/dashboard/lixeira")}>
          Lixeira
        </Sidebar.FooterItem>
        <Sidebar.FooterItem icon={IconLogout} variant="danger" onClick={() => void signOut()}>
          Sair
        </Sidebar.FooterItem>
      </Sidebar.Footer>
    </Sidebar.Root>
  );
}
