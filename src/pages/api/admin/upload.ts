import type { APIRoute } from "astro";
import { getAdminUser } from "@/lib/supabase/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  buildSafeStoragePath,
  validateUploadFile,
  type UploadBucket,
} from "@/lib/security/upload";

export const POST: APIRoute = async ({ request, cookies }) => {
  const admin = await getAdminUser(cookies, request);
  if (!admin) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { "Content-Type": "application/json" },
    });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const bucketRaw = String(formData.get("bucket") ?? "portfolio-public");
    const folder = String(formData.get("folder") ?? "uploads");

    if (!(file instanceof File)) {
      return new Response(JSON.stringify({ error: "File tidak ditemukan" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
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
      return new Response(
        JSON.stringify({ error: validation.error ?? "File tidak valid" }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const storagePath = buildSafeStoragePath(folder, validation.extension);
    const arrayBuffer = await file.arrayBuffer();
    const buffer = new Uint8Array(arrayBuffer);

    const adminClient = createAdminClient();
    const { error: uploadError } = await adminClient.storage
      .from(bucket)
      .upload(storagePath, buffer, {
        contentType: file.type,
        upsert: false,
      });

    if (uploadError) {
      return new Response(JSON.stringify({ error: uploadError.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    const { data: publicUrlData } = adminClient.storage
      .from(bucket)
      .getPublicUrl(storagePath);

    const publicUrl =
      bucket === "portfolio-public" || bucket === "certificates"
        ? publicUrlData.publicUrl
        : storagePath;

    const { data: assetRow, error: assetError } = await adminClient
      .from("media_assets")
      .insert({
        filename: file.name,
        bucket_id: bucket,
        storage_path: storagePath,
        public_url: publicUrl,
        mime_type: file.type,
        file_size: file.size,
      })
      .select()
      .single();

    if (assetError) {
      return new Response(JSON.stringify({ error: assetError.message }), {
        status: 500,
        headers: { "Content-Type": "application/json" },
      });
    }

    return new Response(
      JSON.stringify({
        asset: assetRow,
        public_url: publicUrl,
        storage_path: storagePath,
        bucket_name: bucket,
      }),
      { status: 201, headers: { "Content-Type": "application/json" } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
};
