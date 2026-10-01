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

const files = [...walk("components"), ...walk("app")];
let changed = 0;

for (const file of files) {
  let src = fs.readFileSync(file, "utf8");
  const before = src;
  src = src.replace(
    /(bg-gradient-to-[^\s"']+[^\n"']*?)text-foreground/g,
    "$1text-white"
  );
  src = src.replace(
    /(bg-(?:purple|blue|emerald|red|fuchsia|indigo|pink)-[567]00[^\n"']*?)text-foreground/g,
    "$1text-white"
  );
  if (src !== before) {
    fs.writeFileSync(file, src);
    changed++;
    console.log("fixed", file.replace(/\\/g, "/"));
  }
}

console.log(`Done. Files fixed: ${changed}`);
