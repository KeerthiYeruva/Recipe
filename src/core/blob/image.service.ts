import { put, del } from "@vercel/blob";
import sharp from "sharp";
import slugify from "slugify";

export interface UploadedImage {
  url: string;
  filename: string;
}

export async function uploadMealImage(
  file: File,
  mealTitle: string
): Promise<UploadedImage> {
  try {
    const source = Buffer.from(await file.arrayBuffer());
    const image = sharp(source, { limitInputPixels: 40_000_000 });
    const metadata = await image.metadata();
    if (!["jpeg", "png"].includes(metadata.format ?? "")) {
      throw new Error("Image content must be JPEG or PNG.");
    }
    const data = await image
      .rotate()
      .resize(2400, 2400, {
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp()
      .toBuffer();
    const filename = `${slugify(mealTitle, { lower: true, strict: true }).slice(0, 100) || "recipe"}.webp`;

    const blob = await put(`meals/${filename}`, data, {
      access: "public",
      addRandomSuffix: true,
      contentType: "image/webp",
    });

    return {
      url: blob.url,
      filename: blob.pathname,
    };
  } catch (error) {
    console.error("Failed to upload image to Blob:", error);
    throw new Error("Failed to upload meal image");
  }
}

export async function deleteMealImage(blobPathname: string): Promise<void> {
  try {
    await del(blobPathname);
  } catch (error) {
    console.error("Failed to delete image from Blob:", error);
    throw new Error("Failed to delete meal image");
  }
}
