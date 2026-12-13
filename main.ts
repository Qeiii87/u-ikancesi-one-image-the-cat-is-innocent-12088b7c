// One Image: The Cat Is Innocent
//
// Entry for the make.fun bounty "One Image: The Cat Is Innocent".
// The program writes exactly one image, a 1024x1024 PNG, to
// /output/entry.png. The picture is an original flat illustration of
// a ginger cat sitting perfectly upright and composed, wide innocent
// eyes on the viewer, a small golden halo above its head, beside a
// knocked-over blue vase with a puddle of spilled water — and a clear
// trail of wet pawprints leading from the vase straight to the cat's
// paws, with one flower petal stuck on the cat's head. The cat is
// blameless. The pawprints disagree.
//
// The artwork ships in this repository as cat.png (1024x1024, drawn
// for this entry) and this program emits it deterministically: the
// same bytes in, the same bytes out, on every run. No network, no
// randomness, no environment input.
//
// The grader runs `node /bot/main.ts` with its working directory at
// `/`, so the artwork is located through import.meta.url, never
// through a relative path from the working directory.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The artwork bundled with this entry, resolved next to this file.
const ARTWORK_URL = new URL("./cat.png", import.meta.url);

// Where the judge expects the single image to land.
const OUTPUT_DIR = "/output";
const OUTPUT_PATH = `${OUTPUT_DIR}/entry.png`;

// A PNG file always starts with these eight signature bytes.
const PNG_SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

// The gate requires exactly 1024 by 1024 pixels.
const EXPECTED_WIDTH = 1024;
const EXPECTED_HEIGHT = 1024;

// Read the width and height out of a PNG's IHDR chunk, which starts
// at byte offset 16 (8 signature + 4 length + 4 type "IHDR").
function pngDimensions(bytes: Buffer): { width: number; height: number } {
  return {
    width: bytes.readUInt32BE(16),
    height: bytes.readUInt32BE(20),
  };
}

function main(): void {
  // Load the bundled artwork.
  const image = readFileSync(ARTWORK_URL);

  // Refuse to emit anything that is not a whole PNG of the size the
  // gate requires, so a bad asset can never pass as a valid entry.
  if (image.length < 24 || !image.subarray(0, 8).equals(PNG_SIGNATURE)) {
    throw new Error("cat.png is not a PNG file");
  }
  const { width, height } = pngDimensions(image);
  if (width !== EXPECTED_WIDTH || height !== EXPECTED_HEIGHT) {
    throw new Error(
      `cat.png is ${width}x${height}, expected ${EXPECTED_WIDTH}x${EXPECTED_HEIGHT}`,
    );
  }
  if (image.length > 1_048_576) {
    throw new Error(`cat.png is ${image.length} bytes, over the 1 MiB cap`);
  }

  // Emit the single image exactly as bundled.
  mkdirSync(OUTPUT_DIR, { recursive: true });
  writeFileSync(OUTPUT_PATH, image);

  console.log(`wrote ${OUTPUT_PATH} (${width}x${height}, ${image.length} bytes)`);
}

main();
