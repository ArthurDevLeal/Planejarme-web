import { QuizScreen } from "@/components/dashboard/simulado/quiz-screen";

export default async function SimuladoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <QuizScreen id={id} />;
}
