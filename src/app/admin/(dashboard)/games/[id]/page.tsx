import { notFound } from "next/navigation";
import { getAdminGameById, getAdminTechnologies } from "@/features/admin/queries";
import { GameForm } from "@/components/admin/game-form";

export default async function EditGamePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [game, technologies] = await Promise.all([
    getAdminGameById(id),
    getAdminTechnologies(),
  ]);

  if (!game) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Edit Game: {game.title}</h1>
      </header>
      <GameForm initialGame={game} allTechnologies={technologies} />
    </div>
  );
}
