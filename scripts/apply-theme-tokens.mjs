import fs from "fs";
import path from "path";

const roots = ["components", "app"];
const files = [];

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full);
    else if (/\.(tsx|ts|css)$/.test(entry.name)) files.push(full);
  }
}

for (const r of roots) {
  if (fs.existsSync(r)) walk(r);
}

const replacements = [
  [/bg-\[#0B1020\]/gi, "bg-background"],
  [/bg-\[#070B18\]/gi, "bg-background"],
  [/bg-\[#090D1A\]/gi, "bg-elevated"],
  [/bg-\[#12182E\]/gi, "bg-surface"],
  [/bg-\[#151D35\]/gi, "bg-surface-2"],
  [/bg-\[#18213e\]/gi, "bg-surface-2"],
  [/bg-\[#1a2340\]/gi, "bg-surface-2"],
  [/hover:bg-\[#18213e\]/gi, "hover:bg-surface-2"],
  [/hover:bg-\[#1a2340\]/gi, "hover:bg-surface-2"],
  [/text-\[#8E95A9\]/gi, "text-muted"],
  [/text-\[#A3A8B8\]/gi, "text-muted-2"],
  [/text-\[#A8AFC2\]/gi, "text-muted"],
  [/text-\[#B7BDCE\]/gi, "text-muted"],
  [/text-\[#C4C9D8\]/gi, "text-muted-2"],
  [/text-\[#C9CEDB\]/gi, "text-muted-2"],
  [/border-white\/5\b/g, "border-border"],
  [/border-white\/10\b/g, "border-border"],
  [/border-white\/15\b/g, "border-border"],
  [/border-white\/20\b/g, "border-border-strong"],
  [/border-white\/25\b/g, "border-border-strong"],
  [/bg-white\/5\b/g, "bg-foreground/5"],
  [/bg-white\/10\b/g, "bg-foreground/10"],
  [/bg-white\/\[0\.02\]/g, "bg-foreground/[0.02]"],
  [/bg-white\/\[0\.04\]/g, "bg-foreground/[0.04]"],
  [/hover:bg-white\/5\b/g, "hover:bg-foreground/5"],
  [/hover:bg-white\/10\b/g, "hover:bg-foreground/10"],
  [/hover:bg-white\/\[0\.02\]/g, "hover:bg-foreground/[0.02]"],
  [/divide-white\/5\b/g, "divide-border"],
  [/divide-white\/10\b/g, "divide-border"],
  [/bg-black\/80\b/g, "bg-overlay"],
  [/bg-black\/85\b/g, "bg-overlay"],
  [/bg-slate-950\/60\b/g, "bg-foreground/10"],
  [/placeholder:text-slate-500/g, "placeholder:text-muted"],
  [/text-slate-300/g, "text-muted-2"],
  [/text-slate-400/g, "text-muted"],
  [/text-slate-500/g, "text-muted"],
  [/hover:text-white\b/g, "hover:text-foreground"],
  [/bg-slate-800\b/g, "bg-surface-2"],
  [/bg-slate-700\b/g, "bg-surface-2"],
  // Keep literal text-white on accent buttons; shell text handled below
  [/(\b(?:min-h-screen|flex-1|w-full)\b[^"'`]*?)text-white\b/g, "$1text-foreground"],
];

let changed = 0;
for (const file of files) {
  // skip theme infra itself if needed
  let src = fs.readFileSync(file, "utf8");
  const before = src;
  for (const [re, to] of replacements) {
    src = src.replace(re, to);
  }
  if (src !== before) {
    fs.writeFileSync(file, src);
    changed++;
    console.log("updated", file.replace(/\\/g, "/"));
  }
}

console.log(`Done. Files changed: ${changed}`);
