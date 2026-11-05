import { redirect } from "next/navigation";

export default async function MateriaisPage({ searchParams }: { searchParams: Promise<{ disciplineId?: string }> }) {
  const { disciplineId } = await searchParams;
  redirect(disciplineId ? `/dashboard/arquivos?disciplina=${encodeURIComponent(disciplineId)}` : "/dashboard/arquivos");
}
