// Resize the raw Unsplash downloads into web-ready WebP files in public/img:
// <name>.webp for large screens (max 1600 px wide, portraits max 1100 px) and <name>-sm.webp (640 px) for phones.
import sharp from "sharp";
import { mkdirSync, rmSync } from "node:fs";

const RAW = "C:/Users/zaina/Desktop/KINRA-CLUB-raw";
const OUT = "C:/Users/zaina/Desktop/KINRA-CLUB/public/img/";
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });

const all = [
  "barbell-woman", "barbell-man", "dark-machines", "pullup-bw", "plate-45", "ring-sparring", "heavy-bags",
  "sprint-yellow", "sprint-blocks", "kb-tattoo", "kb-swings", "coach-watch", "coach-plan", "coach-portrait",
  "coach-pushup", "cold-stand", "cold-swim", "rower", "gym-bright", "equip-bw", "industrial-gym", "sparring-grey",
];

for (const name of all) {
  const src = sharp(`${RAW}/${name}.jpg`);
  const { width, height } = await src.metadata();
  const portrait = height > width;
  const w = portrait ? 1100 : 1600;
  await sharp(`${RAW}/${name}.jpg`).resize({ width: w, withoutEnlargement: true }).webp({ quality: 70, effort: 6 }).toFile(`${OUT}${name}.webp`);
  await sharp(`${RAW}/${name}.jpg`).resize({ width: 640 }).webp({ quality: 66, effort: 6 }).toFile(`${OUT}${name}-sm.webp`);
}
console.log("done", all.length);
