import {
  IconAdjustmentsHorizontal,
  IconLock,
  IconUser,
  IconCalendarStats,
  IconCloud,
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
    label: "Plano e armazenamento",
    description: "Seu plano e o espaço usado",
    Icon: IconCloud,
  },
  {
    id: "semestres",
    label: "Semestres",
    description: "Troque ou crie um período",
    Icon: IconCalendarStats,
  },
] as const satisfies readonly { id: string; label: string; description: string; Icon: Icon }[];

export type SettingsSection = (typeof settingsSections)[number]["id"];
