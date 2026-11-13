import { getAdminTechnologies } from "@/features/admin/queries";
import { GameForm } from "@/components/admin/game-form";

export default async function NewGamePage() {
  const technologies = await getAdminTechnologies();

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Game Baru</h1>
      </header>
      <GameForm allTechnologies={technologies} />
    </div>
  );
}
