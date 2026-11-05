import { Dashboard } from "@/components/dashboard";

export default async function ReceivedSharePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <Dashboard.Arquivos.ReceivedShare id={id} />;
}
