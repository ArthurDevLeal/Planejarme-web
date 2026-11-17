import {
  IconAdjustmentsHorizontal,
  IconLock,
  IconUser,
  IconCalendarStats,
  IconCreditCard,
  IconCalendarShare,
} from "@tabler/icons-react";
import type { Icon } from "@tabler/icons-react";

export const settingsSections = [
  {
    id: "perfil",
    label: "Meu perfil",
    description: "Nome, contato e instituição",
    Icon: IconUser,
  },
  {
    id: "seguranca",
    label: "Segurança",
    description: "Senha, seus dados e exclusão da conta",
    Icon: IconLock,
  },
  {
    id: "preferencias",
    label: "Preferências acadêmicas",
    description: "Média, faltas e sistema de notas",
    Icon: IconAdjustmentsHorizontal,
  },
  {
    id: "plano",
    label: "Plano e cobrança",
    description: "Assinatura e espaço usado",
    Icon: IconCreditCard,
  },
  {
    id: "semestres",
    label: "Semestres",
    description: "Troque ou crie um período",
    Icon: IconCalendarStats,
  },
  {
    id: "agenda",
    label: "Sincronizar agenda",
    description: "Prazos e provas no Google Agenda ou no iPhone",
    Icon: IconCalendarShare,
  },
] as const satisfies readonly { id: string; label: string; description: string; Icon: Icon }[];

export type SettingsSection = (typeof settingsSections)[number]["id"];
