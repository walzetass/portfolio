import { getAdminMediaAssets } from "@/features/admin/queries";
import { MediaManager } from "@/components/admin/media-manager";

export default async function AdminMediaPage({
  searchParams,
}: {
  searchParams: Promise<{ search?: string }>;
}) {
  const params = await searchParams;
  const assets = await getAdminMediaAssets(params.search);

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Pustaka Media</h1>
        <p className="text-sm text-muted-foreground">
          Unggah gambar portfolio dan PDF sertifikat dengan validasi MIME dan ukuran file.
        </p>
      </header>
      <MediaManager assets={assets} />
    </div>
  );
}
