import sharp from "sharp";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { put } from "@vercel/blob";

import { uploadMealImage } from "./image.service";

vi.mock("@vercel/blob", () => ({ put: vi.fn(), del: vi.fn() }));

describe("uploadMealImage", () => {
  beforeEach(() => vi.resetAllMocks());

  it("converts an image to WebP and uploads it with a unique suffix", async () => {
    const png = await sharp({
      create: { width: 2, height: 2, channels: 3, background: "red" },
    })
      .png()
      .toBuffer();
    vi.mocked(put).mockResolvedValue({
      url: "https://example.public.blob.vercel-storage.com/meals/cake-unique.webp",
      downloadUrl:
        "https://example.public.blob.vercel-storage.com/meals/cake-unique.webp",
      pathname: "meals/cake-unique.webp",
      contentType: "image/webp",
      contentDisposition: "inline",
      etag: "test",
    });

    await uploadMealImage(new File([png], "cake.png", { type: "image/png" }), "Cake");
    const [path, data, options] = vi.mocked(put).mock.calls[0];
    expect(path).toBe("meals/cake.webp");
    expect(options).toMatchObject({ addRandomSuffix: true, contentType: "image/webp" });
    expect((await sharp(data as Buffer).metadata()).format).toBe("webp");
  });

  it("rejects a file that is not actually a supported image", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    try {
      await expect(
        uploadMealImage(
          new File(["not an image"], "fake.png", {
            type: "image/png",
          }),
          "Cake"
        )
      ).rejects.toThrow("Failed to upload meal image");
      expect(put).not.toHaveBeenCalled();
    } finally {
      log.mockRestore();
    }
  });
});
