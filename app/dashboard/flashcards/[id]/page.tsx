import { StudyScreen } from "@/components/dashboard/flashcards/study-screen";

export default async function FlashcardDeckPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <StudyScreen id={id} />;
}
