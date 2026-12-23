import path from "node:path";
import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "public", "favicon-source.png");

// Keep the browser/search icon independent from the full logo used in the UI.
// Replace this square source and rerun `npm run icons:generate` when needed.
const mark = sharp(source);

const faviconSizes = [16, 32, 48];
const faviconPngs = await Promise.all(
  faviconSizes.map((size) => mark.clone().resize(size, size).png().toBuffer()),
);

// ICO files can contain PNG frames. Keeping 16, 32, and 48 px variants makes
// the legacy /favicon.ico URL work without maintaining a separate source file.
const header = Buffer.alloc(6 + faviconPngs.length * 16);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2);
header.writeUInt16LE(faviconPngs.length, 4);
let offset = header.length;
faviconPngs.forEach((png, index) => {
  const entry = 6 + index * 16;
  const size = faviconSizes[index];
  header.writeUInt8(size, entry);
  header.writeUInt8(size, entry + 1);
  header.writeUInt8(0, entry + 2);
  header.writeUInt8(0, entry + 3);
  header.writeUInt16LE(1, entry + 4);
  header.writeUInt16LE(32, entry + 6);
  header.writeUInt32LE(png.length, entry + 8);
  header.writeUInt32LE(offset, entry + 12);
  offset += png.length;
});

await Promise.all([
  mark.clone().resize(512, 512).png({ compressionLevel: 9 }).toFile(path.join(root, "app", "icon.png")),
  mark.clone().resize(180, 180).png({ compressionLevel: 9 }).toFile(path.join(root, "app", "apple-icon.png")),
  writeFile(path.join(root, "public", "favicon.ico"), Buffer.concat([header, ...faviconPngs])),
]);

console.log("Generated app/icon.png, app/apple-icon.png, and public/favicon.ico from public/favicon-source.png");
