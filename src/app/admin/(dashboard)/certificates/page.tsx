import { getAdminCertificates } from "@/features/admin/queries";
import { CertificatesManager } from "@/components/admin/certificates-manager";

export default async function AdminCertificatesPage() {
  const certificates = await getAdminCertificates();

  return (
    <div className="space-y-6">
      <header className="border-b border-border pb-4">
        <h1 className="text-2xl font-semibold tracking-tight">Kelola Sertifikat</h1>
        <p className="text-sm text-muted-foreground">
          Unggah sertifikat (gambar atau PDF) dan kelola kredensial verifikasi.
        </p>
      </header>
      <CertificatesManager certificates={certificates} />
    </div>
  );
}
