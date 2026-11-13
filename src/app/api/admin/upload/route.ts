import { NextResponse, type NextRequest } from "next/server";
import { getAdminUser } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  buildSafeStoragePath,
  validateUploadFile,
  type UploadBucket,
} from "@/lib/security/upload";

export async function POST(request: NextRequest) {
  const admin = await getAdminUser();
  if (!admin) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const bucketRaw = String(formData.get("bucket") ?? "portfolio-public");
    const folder = String(formData.get("folder") ?? "uploads");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "File tidak ditemukan" }, { status: 400 });
    }

    const bucket: UploadBucket =
      bucketRaw === "certificates" || bucketRaw === "portfolio-private"
        ? bucketRaw
        : "portfolio-public";

    const validation = validateUploadFile(
      { name: file.name, type: file.type, size: file.size },
      bucket
    );

    if (!validation.valid || !validation.extension) {
      return NextResponse.json(
        { error: validation.error ?? "File tidak valid" },
        { status: 400 }
      );
    }

    const storagePath = buildSafeStoragePath(folder, validation.extension);
    const buffer = Buffer.from(await file.arrayBuffer());
    const supabaseAdmin = createAdminClient();

    const { error: uploadError } = await supabaseAdmin.storage
      .from(bucket)
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return NextResponse.json(
        { error: `Gagal mengunggah file: ${uploadError.message}` },
        { status: 500 }
      );
    }

    const { data: publicUrlData } = supabaseAdmin.storage
      .from(bucket)
      .getPublicUrl(storagePath);

    const { data: asset, error: dbError } = await supabaseAdmin
      .from("media_assets")
      .insert({
        filename: file.name,
        storage_path: storagePath,
        public_url: publicUrlData.publicUrl,
        bucket_id: bucket,
        mime_type: file.type,
        file_size: file.size,
      })
      .select("*")
      .single();

    if (dbError) {
      return NextResponse.json(
        { error: "File terunggah tetapi gagal mencatat metadata." },
        { status: 500 }
      );
    }

    return NextResponse.json({ asset }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Permintaan unggah tidak valid" }, { status: 400 });
  }
}
