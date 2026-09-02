import { readFileSync, writeFileSync } from "node:fs";

const path = "/home/ubuntu/catspace-3d/client/src/pages/Home.tsx";
const source = readFileSync(path, "utf8");
const start = source.indexOf('<div className="hidden"><div className="relative min-h-[520px]');
const endMarker = '</div></div><aside className="w-full rounded-2xl border border-[#d6e6e4] bg-white p-6 lg:max-w-[360px]">';
const end = source.indexOf(endMarker, start);
if (start < 0 || end < 0) throw new Error("Old visualizer block markers were not found");
const updated = source.slice(0, start) + source.slice(end + "</div></div>".length);
writeFileSync(path, updated);
console.log("Removed old visualizer JSX block");
