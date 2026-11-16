import { WrappedStory } from "@/components/dashboard/wrapped/story";

export default async function WrappedPage({ params }: { params: Promise<{ semesterId: string }> }) {
  const { semesterId } = await params;
  return <WrappedStory semesterId={semesterId} />;
}
