// Copies the two fonts used by the social preview images out of node_modules,
// so the image routes can read them with a plain file path.
import { copyFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const files = [
  ["@fontsource/fraunces/files/fraunces-latin-600-normal.woff", "fraunces-600.woff"],
  ["@fontsource/nanum-pen-script/files/nanum-pen-script-latin-400-normal.woff", "nanum-pen-400.woff"],
];

mkdirSync("assets", { recursive: true });
for (const [from, to] of files) {
  copyFileSync(join(process.cwd(), "node_modules", from), join("assets", to));
}
console.log("fonts copied to assets/");
