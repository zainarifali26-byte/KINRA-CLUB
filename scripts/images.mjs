// Resize the raw Unsplash downloads into web-ready WebP files in public/img.
import sharp from "sharp";
import { mkdirSync } from "node:fs";

const RAW = "C:/Users/zaina/Desktop/KINRA-CLUB-raw";
const OUT = "C:/Users/zaina/Desktop/KINRA-CLUB/public/img/";
mkdirSync(OUT, { recursive: true });

const big = ["barbell-woman", "dark-machines", "sprint-yellow", "ring-sparring", "industrial-gym"];
const all = [
  "barbell-woman", "barbell-man", "dark-machines", "pullup-bw", "plate-45", "ring-sparring", "heavy-bags",
  "sprint-yellow", "sprint-blocks", "kb-tattoo", "kb-swings", "coach-watch", "coach-plan", "coach-portrait",
  "coach-pushup", "cold-stand", "cold-swim", "rower", "gym-bright", "equip-bw", "industrial-gym", "sparring-grey",
];

for (const name of all) {
  const w = big.includes(name) ? 2200 : 1400;
  await sharp(`${RAW}/${name}.jpg`).resize({ width: w, withoutEnlargement: true }).webp({ quality: 74 }).toFile(`${OUT}${name}.webp`);
  await sharp(`${RAW}/${name}.jpg`).resize({ width: 640 }).webp({ quality: 68 }).toFile(`${OUT}${name}-sm.webp`);
}
console.log("done", all.length);
