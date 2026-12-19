import { NextRequest, NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import { isAdminAuthenticated } from "@/lib/auth";

const ALLOWED_IMAGE_EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"]);
const ALLOWED_VIDEO_EXT = new Set([".mp4", ".webm", ".mov"]);
const MAX_BYTES = 80 * 1024 * 1024;

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    if (!file || !(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "File exceeds 80 MB limit" }, { status: 400 });
    }

    const ext = path.extname(file.name || "").toLowerCase();
    const isImage = ALLOWED_IMAGE_EXT.has(ext);
    const isVideo = ALLOWED_VIDEO_EXT.has(ext);

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: "Unsupported file format. Upload JPG, PNG, WEBP, GIF, MP4, WEBM, or MOV." },
        { status: 400 }
      );
    }

    const safeName = `${Date.now()}-${crypto.randomBytes(5).toString("hex")}${ext}`;

    // Use Vercel Blob when deployed with BLOB_READ_WRITE_TOKEN
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(`sarees/${safeName}`, file, {
        access: "public",
      });
      return NextResponse.json({
        url: blob.url,
        mediaType: isVideo ? "VIDEO" : "IMAGE",
        originalName: file.name,
        size: file.size,
      });
    }

    // Local disk fallback during local development
    const uploadDir = path.join(process.cwd(), "public", "uploads", "sarees");
    await mkdir(uploadDir, { recursive: true });
    const targetPath = path.join(uploadDir, safeName);
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(targetPath, buffer);

    return NextResponse.json({
      url: `/uploads/sarees/${safeName}`,
      mediaType: isVideo ? "VIDEO" : "IMAGE",
      originalName: file.name,
      size: file.size,
    });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json(
      { error: "Upload failed. Check Vercel Blob or server write permissions." },
      { status: 500 }
    );
  }
}
