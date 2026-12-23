import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { designs } from "@/designs/catalog";
import { fill, translations } from "@/i18n/translations";
import { getLetter } from "@/lib/store";
import { countChars } from "@/lib/text";

export const size = { width: 1200, height: 630 };
export const contentType = "image/jpeg";

const asset = (path: string) => readFile(join(process.cwd(), "assets", path));

/** The sealed envelope and the receiver's name. The letter itself is never shown. */
export default async function PreviewImage({ params }: { params: Promise<{ id: string }> }) {
  const letter = await getLetter((await params).id);
  if (!letter) return new Response(null, { status: 404 });

  const [art, latin, latinExtra, ethiopic] = await Promise.all([
    asset(`previews/${letter.designId}.jpg`),
    asset("fonts/young-serif-latin-400-normal.woff"),
    asset("fonts/young-serif-latin-ext-400-normal.woff"),
    asset("fonts/noto-serif-ethiopic-ethiopic-700-normal.woff"),
  ]);
  const title = fill(translations[letter.language].letter.metaTitle, { name: letter.receiverName });
  const length = countChars(title);
  const fontSize = length <= 24 ? 70 : length <= 34 ? 58 : 46;

  const png = new ImageResponse(
    (
      <div style={{ display: "flex", width: "100%", height: "100%", position: "relative" }}>
        {/* eslint-disable-next-line jsx-a11y/alt-text */}
        <img src={`data:image/jpeg;base64,${art.toString("base64")}`} width={1200} height={630} style={{ position: "absolute", top: 0, left: 0 }} />
        <div
          style={{
            position: "absolute",
            left: 60,
            right: 60,
            bottom: 26,
            height: 150,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            textAlign: "center",
            wordBreak: "break-word",
            fontFamily: "Young Serif, Young Serif Extra, Noto Serif Ethiopic",
            fontSize,
            lineHeight: 1.2,
            color: designs[letter.designId].controls.text,
          }}
        >
          {title}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Young Serif", data: latin, weight: 400 },
        { name: "Young Serif Extra", data: latinExtra, weight: 400 },
        { name: "Noto Serif Ethiopic", data: ethiopic, weight: 400 },
      ],
    },
  );
  // WhatsApp ignores heavy previews, and a PNG of this artwork is over 1 MB.
  const jpeg = await sharp(Buffer.from(await png.arrayBuffer())).jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=3600, s-maxage=86400", "X-Robots-Tag": "noindex" },
  });
}
