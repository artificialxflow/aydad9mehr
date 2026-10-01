import fs from "fs";
import path from "path";

function walk(dir, acc = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (full.endsWith(".tsx")) acc.push(full);
  }
  return acc;
}

let changed = 0;
for (const file of walk("components")) {
  let src = fs.readFileSync(file, "utf8");
  const before = src;
  src = src.replace(/\btext-white\b/g, "text-foreground");
  if (src !== before) {
    fs.writeFileSync(file, src);
    changed++;
    console.log("updated", file.replace(/\\/g, "/"));
  }
}
console.log(`Done. Files changed: ${changed}`);
