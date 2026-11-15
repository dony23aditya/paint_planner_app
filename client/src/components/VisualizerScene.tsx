import { useMemo, useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, WheelEvent } from "react";
import { clampVisualizerZoom } from "@shared/scene";

type VisualizerState = { wall: string; accent: string; floor: string; trim: string; light: string; roomTemplate: string };
type MaterialSurface = "wall" | "floor";
export type VisualizerCameraState = { yaw: number; pitch: number; zoom: number };
export type VisualizerFurniture = { id: string; label: string; icon: string; x: number; y: number; color: string };
type VisualizerSceneProps = {
  visualizer: VisualizerState;
  projectType: "indoor" | "outdoor";
  cameraState?: VisualizerCameraState;
  furnitureState?: VisualizerFurniture[];
  onCameraChange?: (camera: VisualizerCameraState) => void;
  onFurnitureChange?: (furniture: VisualizerFurniture[]) => void;
  onMaterialChange?: (surface: MaterialSurface | "accent" | "trim", color: string) => void;
  onRoomTemplateChange?: (roomTemplate: string) => void;
  onLightChange?: (light: string) => void;
  onSave?: () => void;
};

const rooms = [
  { id: "bathroom", label: "Kamar mandi", subtitle: "Spa minimal", icon: "▦", wall: "#d9d4c5", floor: "#d8cbb5", accent: "#7da6a8" },
  { id: "kitchen", label: "Dapur", subtitle: "Modern hangat", icon: "⌂", wall: "#ded5c4", floor: "#b48b62", accent: "#35434a" },
  { id: "living-room", label: "Ruang keluarga", subtitle: "Kontemporer lembut", icon: "▤", wall: "#e8ddce", floor: "#b78e66", accent: "#8b9a82" },
  { id: "terrace", label: "Teras", subtitle: "Outdoor tenang", icon: "⌁", wall: "#cbd7d1", floor: "#9a9c82", accent: "#6f8871" },
];
const materials = [
  { name: "Graphite Slate", code: "AM-ST-091", type: "Batu", color: "#3f4549", stock: 31, price: "Rp 355.000/m²" },
  { name: "Sage Ceramic", code: "AM-CR-084", type: "Keramik", color: "#8b9a82", stock: 216, price: "Rp 198.000/m²" },
  { name: "Sand Microcement", code: "AM-CM-014", type: "Beton", color: "#d8c7af", stock: 86, price: "Rp 240.000/m²" },
  { name: "Terrazzo Alba", code: "AM-TZ-118", type: "Terrazzo", color: "#eee8db", stock: 64, price: "Rp 325.000/m²" },
];
const palette = ["#e8ddce", "#f8f5ee", "#d2c5b2", "#9aa39b", "#727a7e", "#34343a", "#8d4d3d", "#bd7857", "#c7a45a", "#6a7e68", "#d9d0c4", "#7b8da0"];

function RoomScene({ visualizer, camera, roomLabel, dragging, onPointerDown, onPointerMove, onPointerUp, onWheel }: { visualizer: VisualizerState; camera: VisualizerCameraState; roomLabel: string; dragging: boolean; onPointerDown: (event: ReactPointerEvent<HTMLDivElement>) => void; onPointerMove: (event: ReactPointerEvent<HTMLDivElement>) => void; onPointerUp: () => void; onWheel: (event: WheelEvent<HTMLDivElement>) => void }) {
  const transform = `perspective(1100px) rotateX(${camera.pitch}deg) rotateZ(${camera.yaw}deg) scale(${camera.zoom})`;
  const night = visualizer.light === "night";
  return <div onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerLeave={onPointerUp} onWheel={onWheel} className={`relative h-[380px] overflow-hidden rounded-xl border border-[#c8c1b3] bg-[#b9ab9b] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}>
    <div className={`absolute inset-0 transition-[filter] duration-300 ${night ? "brightness-[.58]" : visualizer.light === "sunset" ? "sepia-[.18] saturate-125" : ""}`}>
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_18%,#fff8e8_0,#d7c9b7_42%,#82776d_100%)]" />
      <div className="absolute inset-[9%] origin-center transition-transform duration-150" style={{ transform, transformStyle: "preserve-3d" }}>
        <div className="absolute left-[15%] top-[4%] h-[60%] w-[67%] origin-bottom-left border-[7px] border-white/70 shadow-[0_22px_30px_rgba(51,38,29,.28)]" style={{ background: `linear-gradient(135deg, ${visualizer.wall}, ${visualizer.wall}cc)`, clipPath: "polygon(0 12%, 100% 0, 100% 100%, 0 84%)", transform: "translateZ(-80px)" }}>
          <div className="absolute left-[13%] top-[18%] h-[31%] w-[48%] border-[6px] border-white/70 bg-[#8bb4bd]/70 shadow-inner"><div className="absolute inset-y-0 left-1/2 w-1 bg-white/60" /><div className="absolute inset-x-0 top-1/2 h-1 bg-white/60" /></div>
          <div className="absolute right-[13%] top-[22%] h-2/3 w-[23%] bg-[#765344]/75" style={{ clipPath: "polygon(0 0, 100% 12%, 100% 100%, 0 100%)" }}><div className="absolute inset-2 bg-[#342d2b]/60" /></div>
        </div>
        <div className="absolute bottom-[2%] left-[8%] h-[42%] w-[82%] origin-top-left border-[7px] border-white/55 shadow-[0_26px_26px_rgba(51,38,29,.3)]" style={{ background: `linear-gradient(135deg, ${visualizer.floor}, ${visualizer.floor}bb)`, clipPath: "polygon(0 0, 82% 0, 100% 28%, 100% 100%, 17% 100%)", transform: "translateZ(40px)" }}>
          <div className="absolute left-[28%] top-[18%] h-[28%] w-[39%] rounded-[45%] bg-[#d7d0c3]/80 shadow-[0_12px_12px_rgba(0,0,0,.22)]" /><div className="absolute left-[36%] top-[20%] h-12 w-32 rounded-lg bg-[#4d342b] shadow-[0_7px_0_rgba(0,0,0,.16)]" /><div className="absolute left-[14%] top-[37%] h-[28%] w-[29%] rounded-t-[42%] bg-[#f1eadb] shadow-[10px_12px_0_rgba(56,42,35,.2)]" /><div className="absolute right-[17%] top-[36%] h-20 w-8 rounded-full bg-[#6b8869] shadow-[0_0_0_9px_rgba(255,255,255,.25)]" />
        </div>
        <div className="absolute right-[2%] top-[10%] h-[55%] w-[21%] border-[7px] border-white/60 shadow-[14px_20px_25px_rgba(51,38,29,.24)]" style={{ background: `linear-gradient(160deg, ${visualizer.accent}, ${visualizer.accent}cc)`, clipPath: "polygon(0 0, 100% 10%, 100% 100%, 0 100%)", transform: "translateZ(-20px)" }}><div className="absolute left-[18%] top-[26%] h-[38%] w-[62%] border-4 border-white/45 bg-white/15" /></div>
        <div className="absolute left-[11%] top-[62%] h-2 w-[72%] rounded-full" style={{ backgroundColor: visualizer.trim, transform: "translateZ(60px)" }} />
      </div>
    </div>
    <span className="absolute left-3 top-3 rounded-md bg-[#173d48]/85 px-2 py-1 text-[10px] font-bold tracking-[.12em] text-white">{roomLabel}</span><span className="absolute right-3 top-3 rounded-md bg-white/85 px-2 py-1 text-[10px] font-bold text-[#173d48]">Seret untuk memutar · Scroll untuk zoom</span><span className="absolute bottom-3 left-3 rounded-md bg-white/85 px-2 py-1 text-[10px] font-bold text-[#173d48]">Warna dinding aktif · {visualizer.wall.toUpperCase()}</span>
  </div>;
}

export default function VisualizerScene({ visualizer, projectType, cameraState, furnitureState, onCameraChange, onFurnitureChange, onMaterialChange, onRoomTemplateChange, onLightChange, onSave }: VisualizerSceneProps) {
  void furnitureState; void onFurnitureChange;
  const defaultCamera: VisualizerCameraState = { yaw: -10, pitch: 12, zoom: 1 };
  const camera = cameraState || defaultCamera;
  const [activeSurface, setActiveSurface] = useState<MaterialSurface>("floor");
  const [activeTab, setActiveTab] = useState<"perspective" | "front" | "top">("perspective");
  const [materialSearch, setMaterialSearch] = useState("");
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const room = rooms.find(item => item.id === visualizer.roomTemplate) || rooms[2];
  const filteredMaterials = useMemo(() => materials.filter(item => `${item.name} ${item.type}`.toLowerCase().includes(materialSearch.toLowerCase())), [materialSearch]);
  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => { setDragging(true); dragRef.current = { x: event.clientX, y: event.clientY, yaw: camera.yaw, pitch: camera.pitch }; };
  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => { if (!dragRef.current) return; const drag = dragRef.current; onCameraChange?.({ ...camera, yaw: drag.yaw + (event.clientX - drag.x) * .22, pitch: Math.max(-2, Math.min(28, drag.pitch - (event.clientY - drag.y) * .12)) }); };
  const endDrag = () => { dragRef.current = null; setDragging(false); };
  const zoom = (event: WheelEvent<HTMLDivElement>) => { event.preventDefault(); onCameraChange?.({ ...camera, zoom: clampVisualizerZoom(camera.zoom + (event.deltaY > 0 ? -.05 : .05)) }); };
  const setView = (view: "perspective" | "front" | "top") => { setActiveTab(view); onCameraChange?.(view === "front" ? { ...camera, yaw: 0, pitch: 2 } : view === "top" ? { ...camera, yaw: 0, pitch: 52 } : { ...camera, yaw: -10, pitch: 12 }); };
  const chooseRoom = (id: string) => { onRoomTemplateChange?.(id); };
  const chooseMaterial = (color: string) => onMaterialChange?.(activeSurface, color);
  return <div className="overflow-hidden rounded-2xl border border-[#d9d1c5] bg-[#fbfaf7] text-[#253d43] shadow-[0_18px_45px_rgba(38,54,55,.12)]">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6dfd5] bg-white px-4 py-3"><div><span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#72928c]">Material explorer</span><h2 className="text-xl font-black">Visualiser Ruangan <em className="font-serif font-normal text-[#72928c]">3D</em></h2></div><div className="flex flex-wrap gap-2"><button className="rounded-lg border border-[#d7ded9] bg-white px-3 py-2 text-xs font-bold">Bandingkan sebelum/sesudah</button><button onClick={onSave} className="rounded-lg bg-[#21444a] px-3 py-2 text-xs font-bold text-white">Simpan proyek</button></div></div>
    <div className="border-b border-[#e6dfd5] px-4 pb-4 pt-4"><div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-[.18em] text-[#87918c]">01 · Pilih ruangan</span><span className="text-xs text-[#87918c]">{projectType === "outdoor" ? "Fasad luar" : "Ruang interior"}</span></div><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{rooms.map(item => <button key={item.id} onClick={() => chooseRoom(item.id)} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition ${room.id === item.id ? "border-[#71988f] bg-[#e8f1ed] shadow-sm" : "border-[#e5ded3] bg-white hover:border-[#b6cbc3]"}`}><span className="grid h-8 w-8 place-items-center rounded-md bg-[#eee9df] text-lg">{item.icon}</span><span><strong className="block text-xs">{item.label}</strong><small className="text-[10px] text-[#89928d]">{item.subtitle}</small></span></button>)}</div></div>
    <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_260px]"><div><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><div><strong className="text-sm">{room.label}</strong><span className="ml-2 text-xs text-[#89928d]">3,1 × 4,0 m · 12,4 m² · Cahaya siang</span></div><div className="flex items-center gap-1 rounded-lg border border-[#e1dad0] bg-white p-1">{(["perspective", "front", "top"] as const).map(view => <button key={view} onClick={() => setView(view)} className={`rounded px-2 py-1 text-[10px] font-bold capitalize ${activeTab === view ? "bg-[#21444a] text-white" : "text-[#74817d]"}`}>{view === "perspective" ? "Perspektif" : view === "front" ? "Depan" : "Atas"}</button>)}<span className="ml-2 border-l px-2 text-[10px] font-bold text-[#74817d]">{Math.round(camera.zoom * 100)}%</span></div></div><RoomScene visualizer={visualizer} camera={camera} roomLabel={room.label} dragging={dragging} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onWheel={zoom} /></div>
      <aside className="rounded-xl border border-[#e1dad0] bg-white p-4"><div className="flex items-center justify-between"><div><span className="text-[10px] font-bold uppercase tracking-[.18em] text-[#87918c]">02 · Material inspector</span><h3 className="mt-1 text-lg font-black">Buat sesuai selera</h3></div><button onClick={() => onCameraChange?.(defaultCamera)} className="text-lg text-[#87918c]">↺</button></div><div className="mt-4 grid grid-cols-2 rounded-lg bg-[#f1f4f0] p-1">{(["floor", "wall"] as const).map(surface => <button key={surface} onClick={() => setActiveSurface(surface)} className={`rounded-md py-2 text-xs font-bold ${activeSurface === surface ? "bg-white text-[#21444a] shadow-sm" : "text-[#8a948e]"}`}>{surface === "floor" ? "Lantai" : "Dinding"}</button>)}</div><div className="mt-4 rounded-lg bg-[#f7f5f0] p-3"><span className="text-[10px] font-bold uppercase text-[#8b9590]">Diterapkan ke {activeSurface === "floor" ? "lantai" : "dinding"}</span><div className="mt-2 flex items-center gap-3"><span className="h-11 w-11 rounded-lg border border-white shadow" style={{ backgroundColor: visualizer[activeSurface] }} /><span><strong className="block text-sm">{activeSurface === "floor" ? "Material lantai aktif" : "Cat dinding aktif"}</strong><small className="font-mono text-[10px] text-[#87918c]">{visualizer[activeSurface].toUpperCase()}</small></span></div></div><label className="mt-4 block text-xs font-bold">Skala tekstur <input type="range" className="mt-2 w-full accent-[#628e83]" defaultValue="48" /></label><label className="mt-4 block text-xs font-bold">Kilap <input type="range" className="mt-2 w-full accent-[#628e83]" defaultValue="64" /></label><div className="mt-4 grid grid-cols-4 gap-1">{palette.map(color => <button key={color} onClick={() => chooseMaterial(color)} aria-label={`Gunakan warna ${color}`} className={`h-8 rounded border-2 border-white shadow ${visualizer[activeSurface] === color ? "ring-2 ring-[#21444a]" : ""}`} style={{ backgroundColor: color }} />)}</div><label className="mt-4 block text-xs font-bold">Warna khusus<input type="color" value={visualizer[activeSurface]} onChange={event => chooseMaterial(event.target.value)} className="mt-2 h-9 w-full cursor-pointer rounded bg-transparent" /></label><div className="mt-4 grid grid-cols-3 gap-1">{(["day", "sunset", "night"] as const).map(light => <button key={light} onClick={() => onLightChange?.(light)} className={`rounded border py-1 text-[10px] font-bold capitalize ${visualizer.light === light ? "border-[#71988f] bg-[#e8f1ed]" : "border-[#e5ded3]"}`}>{light === "day" ? "Siang" : light === "sunset" ? "Senja" : "Malam"}</button>)}</div></aside></div>
    <div className="border-t border-[#e6dfd5] bg-white p-4"><div className="flex flex-wrap items-end justify-between gap-3"><div><span className="text-[10px] font-bold uppercase tracking-[.18em] text-[#87918c]">03 · Katalog material</span><h3 className="mt-1 text-lg font-black">Cari hasil akhir Anda</h3></div><input value={materialSearch} onChange={event => setMaterialSearch(event.target.value)} placeholder="Cari material..." className="rounded-lg border border-[#ded8cf] px-3 py-2 text-xs outline-none focus:border-[#71988f]" /></div><div className="mt-3 flex gap-3 overflow-x-auto pb-1">{filteredMaterials.map(item => <button key={item.code} onClick={() => chooseMaterial(item.color)} className="min-w-[190px] rounded-xl border border-[#e4ded5] bg-[#fbfaf7] p-2 text-left transition hover:-translate-y-0.5 hover:shadow-md"><div className="h-14 rounded-lg" style={{ backgroundColor: item.color }} /><span className="mt-2 block text-[10px] font-bold uppercase text-[#87918c]">{item.type}</span><strong className="block text-xs">{item.name}</strong><span className="block text-[10px] text-[#87918c]">{item.code} · {item.stock} tersedia</span><span className="mt-1 block text-xs font-bold">{item.price}</span></button>)}</div></div>
  </div>;
}
