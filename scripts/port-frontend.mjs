import fs from "fs";
import path from "path";

const root = process.cwd();

const files = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(tsx|ts)$/.test(entry.name)) files.push(full);
  }
}

for (const dir of ["components", "context", "data", "types"]) {
  walk(path.join(root, dir));
}

for (const file of files) {
  let src = fs.readFileSync(file, "utf8");
  const rel = path.relative(root, file).replace(/\\/g, "/");

  src = src
    .replace(/from ['"]\.\.\/\.\.\/context\/AppContext['"]/g, "from '@/context/AppContext'")
    .replace(/from ['"]\.\.\/context\/AppContext['"]/g, "from '@/context/AppContext'")
    .replace(/from ['"]\.\.\/\.\.\/types['"]/g, "from '@/types'")
    .replace(/from ['"]\.\.\/types['"]/g, "from '@/types'")
    .replace(/from ['"]\.\.\/data\/mockData['"]/g, "from '@/data/mockData'")
    .replace(/\/src\/assets\/images\//g, "/images/");

  const needsClient =
    rel.startsWith("components/") ||
    rel.startsWith("context/");

  if (needsClient && !src.startsWith("'use client'") && !src.startsWith('"use client"')) {
    src = `'use client';\n\n${src}`;
  }

  fs.writeFileSync(file, src);
  console.log("patched", rel);
}

console.log(`Done: ${files.length} files`);
