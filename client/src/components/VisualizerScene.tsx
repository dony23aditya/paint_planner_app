import type { CSSProperties } from "react";
import { getVisualizerSceneProfile } from "@shared/scene";

type VisualizerState = {
  wall: string;
  accent: string;
  floor: string;
  trim: string;
  light: string;
  roomTemplate: string;
};

type MaterialSurface = "wall" | "accent" | "floor" | "trim";

type VisualizerSceneProps = {
  visualizer: VisualizerState;
  projectType: "indoor" | "outdoor";
  onMaterialChange?: (surface: MaterialSurface, color: string) => void;
};

const roomTemplateLabels: Record<string, string> = {
  "living-room": "Ruang keluarga",
  bedroom: "Kamar tidur",
  kitchen: "Dapur",
  office: "Kantor",
  "minimal-house": "Rumah minimalis",
  "modern-facade": "Fasad modern",
  "tropical-villa": "Vila tropis",
  "shop-house": "Ruko",
};

const materialTabs = ["Bahan", "Cat", "Material", "Objek", "Favorit", "Snapshot", "Laporan", "Simpan"];
const materialSwatches = [
  "#e8ddce", "#f8f5ee", "#d2c5b2", "#9aa39b", "#727a7e", "#34383a", "#8d4d3d", "#bd7857", "#c7a45a", "#6a7e68",
  "#d9d0c4", "#9b8068", "#6a4939", "#3c2e28", "#b5b9b2", "#eef1e9", "#7b8da0", "#c1a47d", "#865d4f", "#5f6b52",
  "#a66d4c", "#d6b08a", "#6e7470", "#3c4348", "#8b9a82", "#f6f1e8", "#b78e66", "#26343a", "#c46f52", "#4f9d9a",
];

const box: CSSProperties = { position: "absolute" };

function WindowWall({ wall, accent }: { wall: string; accent: string }) {
  return <div className="absolute inset-x-[20%] top-[5%] h-[54%] overflow-hidden border-[7px] border-[#eee9dd] bg-[#8fb1b5] shadow-[inset_0_0_25px_rgba(20,30,34,.4),0_8px_0_rgba(255,255,255,.24)]">
    <div className="absolute inset-0 bg-gradient-to-b from-[#accbd2] via-[#8fb6bd] to-[#5f7c7d]" />
    <div className="absolute inset-0 opacity-55" style={{ background: "radial-gradient(circle at 25% 22%, #ecf1e8 0 4%, transparent 5%), radial-gradient(circle at 72% 30%, #cedcce 0 10%, transparent 11%), linear-gradient(150deg, transparent 60%, #4a6960 61% 70%, transparent 71%)" }} />
    <div className="absolute inset-y-0 left-[25%] w-[6px] bg-white/80 shadow-[120px_0_0_rgba(255,255,255,.75),240px_0_0_rgba(255,255,255,.75)]" />
    <div className="absolute inset-x-0 top-1/2 h-[6px] bg-white/80" />
    <div className="absolute bottom-0 inset-x-0 h-[17%]" style={{ background: `linear-gradient(90deg, ${wall}, ${accent}99, ${wall})`, opacity: .42 }} />
    <div className="absolute left-[-5%] top-[-2%] h-[112%] w-[23%] bg-gradient-to-r from-[#432e29] via-[#64453b] to-[#2d2422] shadow-[15px_0_18px_rgba(0,0,0,.22)]" />
    <div className="absolute right-[-5%] top-[-2%] h-[112%] w-[23%] bg-gradient-to-l from-[#432e29] via-[#64453b] to-[#2d2422] shadow-[-15px_0_18px_rgba(0,0,0,.22)]" />
    <div className="absolute left-[3%] top-0 h-3 w-[20%] bg-[#3b2825] shadow-[calc(380px)_0_0_#3b2825]" />
  </div>;
}

function Bookshelf({ side, trim }: { side: "left" | "right"; trim: string }) {
  const books = ["#9b5f4f", "#d0a15c", "#546b68", "#c4c8b9", "#665143", "#835f3e", "#9ea68c", "#4c5665", "#bd7e58", "#6b725a"];
  return <div className={`absolute ${side === "left" ? "left-[5%]" : "right-[5%]"} top-[10%] h-[57%] w-[14%] border-[5px] border-[#d9d5c9] bg-[#e9e4d8] shadow-[8px_12px_20px_rgba(20,25,25,.3)]`}>
    <div className="absolute inset-x-[8%] top-[3%] h-4 bg-[#b9b1a2]" />
    {[0, 1, 2, 3, 4].map(row => <div key={row} className="absolute inset-x-[8%] h-[17%] border-b-[5px] border-[#b8afa0]" style={{ top: `${8 + row * 18}%` }}>
      <div className="absolute bottom-[8%] left-[6%] flex h-[72%] items-end gap-[3px]">{Array.from({ length: 4 + (row % 2) }).map((_, index) => <span key={index} className="block w-3 rounded-t-[2px]" style={{ height: `${45 + ((index + row) % 4) * 13}%`, background: books[(index + row * 2) % books.length] }} />)}</div>
      <div className="absolute bottom-[12%] right-[8%] h-4 w-5 rounded-full" style={{ background: row === 2 ? trim : "#bd9a52" }} />
    </div>)}
  </div>;
}

function Fireplace({ wall }: { wall: string }) {
  return <div className="absolute left-[35%] top-[13%] h-[50%] w-[30%] border-x-[7px] border-t-[7px] border-[#b7b0a3] bg-[#d9d5ca] shadow-[0_12px_18px_rgba(25,28,28,.26)]">
    <div className="absolute inset-x-[11%] top-[7%] h-[62%] border-[7px] border-[#605a55] bg-gradient-to-b from-[#4e5555] to-[#1e2223] shadow-inner">
      <div className="absolute bottom-[12%] left-1/2 h-4 w-[55%] -translate-x-1/2 rounded-[50%] bg-[#c77735] blur-[3px]" />
      <div className="absolute bottom-[8%] left-[25%] h-[45%] w-[50%] rounded-t-[50%] bg-gradient-to-t from-[#e06132] via-[#f1a63c] to-[#fff1a0] opacity-90" />
    </div>
    <div className="absolute bottom-[5%] left-[13%] h-[22%] w-[74%] bg-[#eee9dc] shadow-[0_5px_0_#aaa293]" />
    <div className="absolute left-[18%] top-[10%] h-3 w-6 rounded-full bg-[#876b49] shadow-[25px_6px_0_#6a5544,52px_-3px_0_#b08a58,78px_5px_0_#745b43]" />
  </div>;
}

function Rug({ accent }: { accent: string }) {
  return <div className="absolute bottom-[8%] left-[23%] h-[26%] w-[57%] rotate-[2deg] rounded-[50%] border-[6px] border-[#e9e2d5]/80 shadow-[0_15px_14px_rgba(20,25,25,.28)]" style={{ background: `repeating-linear-gradient(18deg, #6e5e53 0 13px, #ded8c8 13px 27px, ${accent} 27px 38px, #f0ece0 38px 51px)` }} />;
}

function Sofa({ className, accent, back = false }: { className: string; accent: string; back?: boolean }) {
  return <div className={`absolute ${className} h-[24%] w-[29%]`} style={{ ...box, filter: "drop-shadow(12px 14px 8px rgba(15,20,20,.32))" }}>
    <div className={`absolute inset-x-0 bottom-0 h-[53%] rounded-[20px] border-[5px] border-[#d6d0c1] ${back ? "bg-[#eeeade]" : "bg-[#f5f0df]"}`} />
    <div className="absolute inset-x-[4%] bottom-[43%] h-[48%] rounded-[17px] border-[5px] border-[#d0c9b8] bg-gradient-to-b from-[#fffaf0] to-[#e4ddcf]" />
    <div className="absolute bottom-[48%] left-[13%] h-[25%] w-[25%] rounded-[8px] bg-[#e8dfce]" /><div className="absolute bottom-[48%] left-[40%] h-[25%] w-[25%] rounded-[8px]" style={{ background: accent }} /><div className="absolute bottom-[48%] right-[12%] h-[25%] w-[25%] rounded-[8px] bg-[#d7cbb7]" />
    <div className="absolute bottom-[-9%] left-[12%] h-[12%] w-[8%] rounded-b bg-[#5b4334] shadow-[170px_0_0_#5b4334]" />
  </div>;
}

function CoffeeTable() {
  return <div className="absolute bottom-[25%] left-[46%] h-[18%] w-[20%]" style={{ ...box, filter: "drop-shadow(12px 14px 8px rgba(15,20,20,.35))" }}>
    <div className="absolute top-0 h-[34%] w-full rounded-[48%] border-[4px] border-[#271b19] bg-gradient-to-br from-[#5b3428] to-[#211619]" />
    <div className="absolute left-[19%] top-[20%] h-[78%] w-[6%] rotate-[8deg] bg-[#241815] shadow-[105px_0_0_#241815]" /><div className="absolute left-[44%] top-[18%] h-[80%] w-[6%] rotate-[-8deg] bg-[#241815]" />
    <div className="absolute left-[43%] top-[-7%] h-5 w-10 rounded-[50%] bg-[#cf8e38]" />
  </div>;
}

function MaterialShelf({ visualizer, onMaterialChange }: { visualizer: VisualizerState; onMaterialChange?: VisualizerSceneProps["onMaterialChange"] }) {
  const surface: MaterialSurface = "wall";
  return <div className="absolute inset-x-0 bottom-0 z-30 h-[150px] border-t-[6px] border-[#8eae55] bg-gradient-to-b from-[#f3f3e9] to-[#d6d8c9] shadow-[0_-9px_18px_rgba(15,20,20,.22)]">
    <div className="flex h-8 items-center gap-1 border-b border-[#aeb6a0] bg-[#e6eadb] px-2 text-[10px] font-bold text-[#3e4d3d]">
      {materialTabs.map((tab, index) => <button key={tab} className={`h-7 rounded-t-md border border-[#b7c1ab] px-3 ${index === 0 ? "bg-white text-[#6b4934]" : "bg-[#d5ddca] hover:bg-white"}`}>{tab}</button>)}
    </div>
    <div className="flex h-[112px] gap-3 p-2">
      <div className="hidden w-[110px] shrink-0 border-r border-[#b5bead] pr-2 text-[9px] text-[#5d6956] sm:block"><span className="mb-1 block font-bold">Pencarian bahan</span><div className="rounded border border-[#aab5a0] bg-white px-2 py-1 text-[#9a9e96]">ketik kata kunci...</div><span className="mt-3 block font-bold">Kategori</span><div className="mt-1 rounded border border-[#aab5a0] bg-white px-2 py-1">Kain / Dinding</div><div className="mt-1 rounded border border-[#aab5a0] bg-white px-2 py-1">Semua bahan</div></div>
      <div className="grid flex-1 grid-cols-6 gap-2 overflow-hidden sm:grid-cols-10">{materialSwatches.map((color, index) => <button key={`${color}-${index}`} type="button" aria-label={`Gunakan material ${color}`} onClick={() => onMaterialChange?.(surface, color)} className={`h-[42px] rounded-sm border-2 border-white shadow-[0_1px_3px_rgba(0,0,0,.32)] transition hover:scale-105 ${visualizer.wall.toLowerCase() === color ? "ring-2 ring-[#496737] ring-offset-1" : ""}`} style={{ background: index % 5 === 0 ? `repeating-linear-gradient(135deg, ${color} 0 5px, #ffffff33 5px 7px)` : color }} />)}</div>
      <div className="hidden w-[108px] shrink-0 border-l border-[#b5bead] pl-2 text-[9px] text-[#5d6956] md:block"><span className="block font-bold">Material aktif</span><div className="mt-2 h-12 rounded border-2 border-white shadow" style={{ background: visualizer.wall }} /><span className="mt-1 block font-mono">{visualizer.wall.toUpperCase()}</span><button onClick={() => onMaterialChange?.("wall", visualizer.wall)} className="mt-2 rounded bg-[#78a941] px-2 py-1 font-bold text-white">Tambah ke favorit</button></div>
    </div>
  </div>;
}

export default function VisualizerScene({ visualizer, projectType, onMaterialChange }: VisualizerSceneProps) {
  const isOutdoor = projectType === "outdoor";
  const sceneProfile = getVisualizerSceneProfile(projectType, visualizer.roomTemplate);
  const lightFilter = visualizer.light === "night" ? "brightness(.68) saturate(.78)" : visualizer.light === "sunset" ? "sepia(.14) saturate(1.18)" : "none";
  const roomLabel = sceneProfile.projectType === "outdoor" ? "FASAD / LUAR RUANGAN" : "RUANG KELUARGA / INTERIOR";
  const templateLabel = roomTemplateLabels[visualizer.roomTemplate] || visualizer.roomTemplate.replaceAll("-", " ");
  const wallStyle: CSSProperties = { background: `linear-gradient(135deg, ${visualizer.wall}, ${visualizer.wall}dd)` };
  const floorStyle: CSSProperties = { background: `linear-gradient(90deg, ${visualizer.floor} 0 3px, transparent 3px 100%), linear-gradient(${visualizer.floor}, ${visualizer.floor})`, backgroundSize: "48px 48px" };

  return <div className="relative min-h-[720px] overflow-hidden rounded-[4px] border-[3px] border-[#789756] bg-[#dbe2d0] shadow-[0_16px_30px_rgba(30,48,32,.22)]" style={{ filter: lightFilter }}>
    <div className="absolute inset-x-0 top-0 z-40 flex h-11 items-center justify-between border-b border-[#b5c299] bg-gradient-to-b from-[#eef4e0] to-[#cdddb8] px-3 text-[#344a2d] shadow-sm">
      <div className="flex items-center gap-2"><span className="font-serif text-xl font-bold tracking-[-.08em] text-[#6d9e35]">3Dream<span className="text-[#caa15b]">+</span></span><span className="hidden text-[9px] font-bold uppercase tracking-[.14em] sm:inline">Perencana ruang & material</span></div>
      <div className="flex items-center gap-1 text-xs"><button className="rounded border border-[#9aac80] bg-white px-2 py-1 font-bold">Simpan</button><button className="rounded border border-[#9aac80] bg-white px-2 py-1">↶</button><button className="rounded border border-[#9aac80] bg-white px-2 py-1">↷</button><button className="rounded border border-[#9aac80] bg-white px-2 py-1">Kamera</button><span className="ml-2 rounded border border-[#9aac80] bg-[#d9e5ca] px-1 py-1">BP</span><button className="border border-[#9aac80] bg-white px-2 py-1">2D</button><button className="border border-[#789756] bg-[#85b94e] px-2 py-1 font-bold text-white">3D</button></div>
    </div>
    <div className="absolute inset-x-0 top-11 bottom-[150px] overflow-hidden" style={wallStyle}>
      <div className="absolute inset-x-0 top-0 h-7 bg-gradient-to-b from-[#e7e6db] to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-[39%]" style={floorStyle} />
      <div className="absolute inset-x-0 bottom-[36%] h-4 border-y-2 border-white/80" style={{ background: visualizer.trim }} />
      {!isOutdoor && <WindowWall wall={visualizer.wall} accent={visualizer.accent} />}
      <Bookshelf side="left" trim={visualizer.trim} /><Bookshelf side="right" trim={visualizer.trim} />
      <Fireplace wall={visualizer.wall} />
      <Rug accent={visualizer.accent} />
      <Sofa className="bottom-[19%] left-[12%]" accent={visualizer.accent} back />
      <Sofa className="bottom-[21%] right-[9%]" accent={visualizer.accent} />
      <CoffeeTable />
      <div className="absolute bottom-[19%] left-[6%] h-[20%] w-[5%] rounded-t-[45%] bg-[#8f9380] shadow-[0_15px_11px_rgba(20,25,25,.26)]"><div className="absolute bottom-0 left-1/2 h-1/2 w-3 -translate-x-1/2 bg-[#70513c]" /></div>
      <div className="absolute bottom-[35%] left-0 right-0 h-3 bg-black/15 blur-sm" />
    </div>
    <div className="absolute left-3 top-[58px] z-20 rounded border border-white/70 bg-black/35 px-2 py-1 text-[10px] font-black tracking-[.12em] text-white">{roomLabel}</div>
    <div className="absolute right-3 top-[58px] z-20 rounded border border-white/70 bg-[#294329]/80 px-2 py-1 text-[10px] font-bold text-white">{templateLabel} · tampilan kamera</div>
    <div className="absolute bottom-[158px] left-3 z-20 rounded bg-white/80 px-2 py-1 text-[9px] font-bold text-[#354936] shadow">Pratinjau ruang interaktif · material dapat dipilih di bawah</div>
    <MaterialShelf visualizer={visualizer} onMaterialChange={onMaterialChange} />
  </div>;
}
