import { getAdminMessages } from "@/features/admin/queries";
import { MessagesManager } from "@/components/admin/messages-manager";

export default async function AdminMessagesPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const params = await searchParams;
  const messages = await getAdminMessages(params.search);

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Pesan Masuk</h1>
        <p className="text-sm text-muted-foreground">
          Pesan yang dikirim melalui formulir kontak publik.
        </p>
      </header>
      <MessagesManager messages={messages} />
    </div>
  );
}
