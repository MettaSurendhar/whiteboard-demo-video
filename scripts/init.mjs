// node <skill>/scripts/init.mjs [folder]   starts a video project (default: ./demo-video). Never overwrites files that are already there.
import { cpSync, existsSync, writeFileSync } from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const skill = path.dirname(path.dirname(fileURLToPath(import.meta.url))), to = path.resolve(process.argv[2] ?? "demo-video"), update = process.argv.includes("--update-kit");
cpSync(path.join(skill, "kit"), path.join(to, "kit"), { recursive: true, force: update }); cpSync(path.join(skill, "starter"), to, { recursive: true, force: false });
if (!existsSync(path.join(to, ".gitignore"))) writeFileSync(path.join(to, ".gitignore"), "out/\nfootage/\nkit/\nnarration.*\n.env\n");
console.log(`ready: ${to}\nnext:  cd "${to}"  then  node kit/check.mjs`);
