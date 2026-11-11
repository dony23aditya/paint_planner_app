import { useRef, useState } from "react";
import type { PointerEvent as ReactPointerEvent, WheelEvent } from "react";
import { clampFurniturePosition, clampVisualizerZoom, getVisualizerSceneProfile } from "@shared/scene";

type VisualizerState = { wall: string; accent: string; floor: string; trim: string; light: string; roomTemplate: string };
type MaterialSurface = "wall" | "accent" | "floor" | "trim";
export type VisualizerCameraState = { yaw: number; pitch: number; zoom: number };
export type VisualizerFurniture = { id: string; label: string; icon: string; x: number; y: number; color: string };
type VisualizerSceneProps = { visualizer: VisualizerState; projectType: "indoor" | "outdoor"; cameraState?: VisualizerCameraState; furnitureState?: VisualizerFurniture[]; onCameraChange?: (camera: VisualizerCameraState) => void; onFurnitureChange?: (furniture: VisualizerFurniture[]) => void; onMaterialChange?: (surface: MaterialSurface, color: string) => void; onSave?: () => void };

const materialTabs = ["Bahan", "Cat", "Material", "Objek", "Favorit", "Snapshot", "Laporan", "Simpan"];
const swatches = ["#e8ddce", "#f8f5ee", "#d2c5b2", "#9aa39b", "#727a7e", "#34383a", "#8d4d3d", "#bd7857", "#c7a45a", "#6a7e68", "#d9d0c4", "#9b8068", "#6a4939", "#3c2e28", "#b5b9b2", "#eef1e9", "#7b8da0", "#c1a47d", "#865d4f", "#5f6b52", "#a66d4c", "#d6b08a", "#6e7470", "#3c4348", "#8b9a82", "#f6f1e8", "#b78e66", "#26343a", "#c46f52", "#4f9d9a"];
const furnitureCatalog = [
  { label: "Sofa 3 dudukan", shortLabel: "Sofa", category: "Sofa", icon: "▰", color: "#eee8d7" },
  { label: "Kursi santai", shortLabel: "Kursi", category: "Sofa", icon: "▰", color: "#9ba9b0" },
  { label: "Meja kopi", shortLabel: "Meja", category: "Meja", icon: "▱", color: "#51352c" },
  { label: "Meja makan", shortLabel: "Makan", category: "Meja", icon: "▤", color: "#866047" },
  { label: "Kitchen island", shortLabel: "Island", category: "Dapur", icon: "▰", color: "#d4c2a8" },
  { label: "Kompor tanam", shortLabel: "Kompor", category: "Dapur", icon: "▦", color: "#34383a" },
  { label: "Bathtub", shortLabel: "Bathtub", category: "Kamar mandi", icon: "▱", color: "#9ed3d5" },
  { label: "Wastafel", shortLabel: "Wastafel", category: "Kamar mandi", icon: "▰", color: "#eef1e9" },
  { label: "Tanaman", shortLabel: "Tanaman", category: "Dekorasi", icon: "♣", color: "#75945f" },
  { label: "Lampu lantai", shortLabel: "Lampu", category: "Dekorasi", icon: "◉", color: "#d3a75b" },
];
const furnitureCategories = ["Sofa", "Meja", "Dapur", "Kamar mandi", "Dekorasi"] as const;

function MaterialShelf({ visualizer, activeSurface, activeTab, onTabClick, setActiveSurface, onMaterialChange }: { visualizer: VisualizerState; activeSurface: MaterialSurface; activeTab: string; onTabClick: (tab: string) => void; setActiveSurface: (surface: MaterialSurface) => void; onMaterialChange?: VisualizerSceneProps["onMaterialChange"] }) {
  const activeColor = visualizer[activeSurface];
  return <div className="absolute inset-x-0 bottom-0 z-40 h-[154px] border-t-[5px] border-[#8eae55] bg-gradient-to-b from-[#f3f3e9] to-[#d6d8c9] shadow-[0_-9px_18px_rgba(15,20,20,.24)]">
    <div className="flex h-8 items-center gap-1 overflow-hidden border-b border-[#aeb6a0] bg-[#e6eadb] px-2 text-[10px] font-bold text-[#3e4d3d]">{materialTabs.map(tab => <button key={tab} type="button" onClick={() => onTabClick(tab)} className={`h-7 shrink-0 rounded-t-md border border-[#b7c1ab] px-3 ${activeTab === tab ? "bg-white text-[#6b4934]" : "bg-[#d5ddca]"}`}>{tab}</button>)}</div>
    <div className="flex h-[116px] gap-2 p-2">
      <div className="hidden w-[125px] shrink-0 border-r border-[#b5bead] pr-2 text-[9px] text-[#5d6956] sm:block"><b className="block">Bidang yang diwarnai</b><div className="mt-2 grid grid-cols-2 gap-1">{([["wall", "Dinding"], ["floor", "Lantai"], ["accent", "Aksen"], ["trim", "Lis"]] as const).map(([surface, label]) => <button key={surface} onClick={() => setActiveSurface(surface)} className={`rounded border px-1 py-1 text-left ${activeSurface === surface ? "border-[#6f9a4b] bg-[#dce9cf] font-bold" : "border-[#aab5a0] bg-white"}`}>{label}</button>)}</div><span className="mt-3 block font-bold">Warna aktif</span><div className="mt-1 h-6 rounded border-2 border-white shadow" style={{ background: activeColor }} /></div>
      <div className="grid flex-1 grid-cols-6 gap-2 overflow-hidden sm:grid-cols-10">{swatches.map((color, index) => <button key={`${color}-${index}`} type="button" aria-label={`Gunakan warna ${color}`} onClick={() => onMaterialChange?.(activeSurface, color)} className={`h-[43px] rounded-sm border-2 border-white shadow-[0_1px_3px_rgba(0,0,0,.32)] transition hover:scale-105 ${activeColor.toLowerCase() === color ? "ring-2 ring-[#496737] ring-offset-1" : ""}`} style={{ background: index % 5 === 0 ? `repeating-linear-gradient(135deg, ${color} 0 5px, #ffffff33 5px 7px)` : color }} />)}</div>
      <div className="hidden w-[112px] shrink-0 border-l border-[#b5bead] pl-2 text-[9px] text-[#5d6956] md:block"><b className="block">Material aktif</b><div className="mt-2 h-12 rounded border-2 border-white shadow" style={{ background: activeColor }} /><span className="mt-1 block font-mono">{activeColor.toUpperCase()}</span></div>
    </div>
  </div>;
}

export default function VisualizerScene({ visualizer, projectType, cameraState, furnitureState, onCameraChange, onFurnitureChange, onMaterialChange, onSave }: VisualizerSceneProps) {
  const sceneProfile = getVisualizerSceneProfile(projectType, visualizer.roomTemplate);
  const [activeSurface, setActiveSurface] = useState<MaterialSurface>("wall");
  const defaultCamera: VisualizerCameraState = { yaw: -18, pitch: 24, zoom: 1 };
  const camera = cameraState || defaultCamera;
  const [selectedFurniture, setSelectedFurniture] = useState<string | null>(null);
  const [furnitureCategory, setFurnitureCategory] = useState<(typeof furnitureCategories)[number]>("Sofa");
  const [viewMode, setViewMode] = useState<"2D" | "3D">("3D");
  const [activeTab, setActiveTab] = useState("Bahan");
  const [snapshotLabel, setSnapshotLabel] = useState("");
  const [dragId, setDragId] = useState<string | null>(null);
  const defaultFurniture: VisualizerFurniture[] = [{ id: "sofa", label: "Sofa", icon: "▰", x: 32, y: 55, color: "#eee8d7" }, { id: "table", label: "Meja", icon: "▱", x: 52, y: 58, color: "#51352c" }, { id: "plant", label: "Tanaman", icon: "♣", x: 67, y: 66, color: "#75945f" }];
  const furniture = furnitureState || defaultFurniture;
  const stageRef = useRef<HTMLDivElement>(null);
  const cameraDragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const isNight = visualizer.light === "night";
  const cameraTransform = viewMode === "2D" ? `scale(${Math.max(0.88, camera.zoom)})` : `perspective(1300px) rotateX(${camera.pitch}deg) rotateZ(${camera.yaw}deg) scale(${camera.zoom})`;
  const roomLabel = sceneProfile.projectType === "outdoor" ? "FASAD / LUAR RUANGAN" : "CUTAWAY / RUANG TERBUKA";
  const lightFilter = visualizer.light === "night" ? "brightness(.68)" : visualizer.light === "sunset" ? "sepia(.24) saturate(1.18)" : "none";

  const addFurniture = (item: typeof furnitureCatalog[number]) => {
    const id = `${item.label.toLowerCase().replaceAll(" ", "-")}-${Date.now()}`;
    onFurnitureChange?.([...furniture, { id, ...item, x: 48, y: 52 }]);
    setSelectedFurniture(id);
  };
  const removeSelected = () => { if (!selectedFurniture) return; onFurnitureChange?.(furniture.filter(item => item.id !== selectedFurniture)); setSelectedFurniture(null); };
  const moveFurniture = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!dragId && cameraDragRef.current) {
      const drag = cameraDragRef.current;
      onCameraChange?.({ ...camera, yaw: drag.yaw + (event.clientX - drag.x) * 0.35, pitch: Math.max(8, Math.min(42, drag.pitch - (event.clientY - drag.y) * 0.22)) });
      return;
    }
    if (!dragId || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = clampFurniturePosition(((event.clientX - rect.left) / rect.width) * 100);
    const y = clampFurniturePosition(((event.clientY - rect.top) / rect.height) * 100, 5, 92);
    onFurnitureChange?.(furniture.map(item => item.id === dragId ? { ...item, x, y } : item));
  };
  const zoomCamera = (event: WheelEvent<HTMLDivElement>) => { event.preventDefault(); onCameraChange?.({ ...camera, zoom: clampVisualizerZoom(camera.zoom + (event.deltaY > 0 ? -.05 : .05)) }); };
  const resetCamera = () => onCameraChange?.(defaultCamera);
  const onTabClick = (tab: string) => {
    setActiveTab(tab);
    if (tab === "Cat") setActiveSurface("wall");
    if (tab === "Material") setActiveSurface("floor");
    if (tab === "Objek") setFurnitureCategory("Sofa");
    if (tab === "Favorit") setFurnitureCategory("Dekorasi");
    if (tab === "Snapshot") { const savedAt = new Date().toISOString(); localStorage.setItem("catspace-visualizer-snapshot", JSON.stringify({ visualizer, camera, furniture, savedAt })); setSnapshotLabel(`Snapshot tersimpan ${new Date(savedAt).toLocaleTimeString("id-ID")}`); }
    if (tab === "Laporan") { const report = JSON.stringify({ visualizer, camera, furniture, exportedAt: new Date().toISOString() }, null, 2); const url = URL.createObjectURL(new Blob([report], { type: "application/json" })); const link = document.createElement("a"); link.href = url; link.download = "catspace-visualizer-report.json"; link.click(); URL.revokeObjectURL(url); }
    if (tab === "Simpan") onSave?.();
  };
  const startCameraDrag = (event: ReactPointerEvent<HTMLDivElement>) => { if (dragId) return; cameraDragRef.current = { x: event.clientX, y: event.clientY, yaw: camera.yaw, pitch: camera.pitch }; };
  const stopCameraDrag = () => { cameraDragRef.current = null; setDragId(null); };

  return <div className={`relative min-h-[740px] overflow-hidden rounded-[4px] border-[3px] border-[#789756] bg-[#c9d2bd] shadow-[0_16px_30px_rgba(30,48,32,.22)] ${isNight ? "brightness-[.72]" : ""}`}>
    <div className="absolute inset-x-0 top-0 z-50 flex h-11 items-center justify-between border-b border-[#b5c299] bg-gradient-to-b from-[#eef4e0] to-[#cdddb8] px-3 text-[#344a2d] shadow-sm">
      <div className="flex items-center gap-2"><span className="font-serif text-xl font-bold tracking-[-.08em] text-[#6d9e35]">3Dream<span className="text-[#caa15b]">+</span></span><span className="hidden text-[9px] font-bold uppercase tracking-[.14em] sm:inline">Perencana ruang & material</span></div>
      <div className="flex items-center gap-1 text-xs"><button onClick={resetCamera} className="rounded border border-[#9aac80] bg-white px-2 py-1 font-bold">Reset kamera</button><button onClick={() => onCameraChange?.({ ...camera, yaw: camera.yaw - 8 })} className="rounded border border-[#9aac80] bg-white px-2 py-1">↶</button><button onClick={() => onCameraChange?.({ ...camera, yaw: camera.yaw + 8 })} className="rounded border border-[#9aac80] bg-white px-2 py-1">↷</button><button onClick={() => onCameraChange?.({ ...camera, pitch: 40 })} className="rounded border border-[#9aac80] bg-[#d9e5ca] px-1 py-1">BP</button><button onClick={() => setViewMode("2D")} className={`border border-[#9aac80] px-2 py-1 ${viewMode === "2D" ? "bg-[#85b94e] font-bold text-white" : "bg-white"}`}>2D</button><button onClick={() => setViewMode("3D")} className={`border border-[#789756] px-2 py-1 ${viewMode === "3D" ? "bg-[#85b94e] font-bold text-white" : "bg-white"}`}>3D</button></div>
    </div>
    <div ref={stageRef} onPointerDown={startCameraDrag} onPointerMove={moveFurniture} onPointerUp={stopCameraDrag} onPointerLeave={stopCameraDrag} onWheel={zoomCamera} className="absolute inset-x-0 top-11 bottom-[154px] cursor-grab overflow-hidden bg-[#8d7768] active:cursor-grabbing">
      <div className="absolute inset-0 origin-center bg-cover bg-center bg-no-repeat transition-transform duration-150" style={{ backgroundImage: "url('/manus-storage/catspace-isometric-apartment_136924f7.jpg')", transform: cameraTransform, filter: lightFilter }} />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-black/20" />
      <div className="pointer-events-none absolute left-[4%] top-[7%] h-[30%] w-[55%] opacity-20 mix-blend-color" style={{ backgroundColor: visualizer.wall, clipPath: "polygon(0 10%, 88% 0, 100% 73%, 38% 100%)", transform: cameraTransform }} />
      <div className="pointer-events-none absolute left-[20%] top-[22%] h-[23%] w-[44%] opacity-22 mix-blend-color" style={{ backgroundColor: visualizer.accent, clipPath: "polygon(0 0, 100% 12%, 100% 92%, 8% 100%)", transform: cameraTransform }} />
      <div className="pointer-events-none absolute left-[7%] bottom-[4%] h-[27%] w-[65%] opacity-19 mix-blend-color" style={{ backgroundColor: visualizer.floor, clipPath: "polygon(0 28%, 66% 0, 100% 48%, 60% 100%, 8% 82%)", transform: cameraTransform }} />
      <div className="pointer-events-none absolute inset-x-[5%] bottom-[5%] h-2 opacity-70" style={{ backgroundColor: visualizer.trim, transform: cameraTransform }} />
      {furniture.map(item => <button key={item.id} type="button" onPointerDown={event => { event.stopPropagation(); setDragId(item.id); setSelectedFurniture(item.id); }} onClick={() => setSelectedFurniture(item.id)} className={`absolute z-20 grid h-12 w-16 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-lg border-2 text-2xl shadow-[0_7px_12px_rgba(0,0,0,.3)] transition ${selectedFurniture === item.id ? "border-[#f5d26d] ring-4 ring-[#f5d26d]/40" : "border-white/80"}`} style={{ left: `${item.x}%`, top: `${item.y}%`, background: `${item.color}dd`, transform: `translate(-50%,-50%) rotateZ(${-camera.yaw / 3}deg)` }} title={`Pindahkan ${item.label}`}>{item.icon}<span className="absolute -bottom-4 whitespace-nowrap rounded bg-[#183d48]/85 px-1.5 py-0.5 text-[8px] font-bold text-white">{item.label}</span></button>)}
      <div className="absolute left-3 top-3 z-30 rounded border border-white/70 bg-black/45 px-2 py-1 text-[10px] font-black tracking-[.12em] text-white">{roomLabel}</div><div className="absolute right-3 top-3 z-30 rounded border border-white/70 bg-[#294329]/80 px-2 py-1 text-[10px] font-bold text-white">Drag untuk memutar · Scroll untuk zoom</div>{snapshotLabel && <div className="absolute bottom-3 left-3 z-30 rounded bg-white/90 px-2 py-1 text-[10px] font-bold text-[#354936]">{snapshotLabel}</div>}
    </div>
    <div className="absolute bottom-[158px] left-3 z-40 flex items-center gap-2 rounded bg-white/90 px-2 py-1 text-[9px] font-bold text-[#354936] shadow"><span>Kamera: {Math.round(camera.zoom * 100)}%</span><button onClick={removeSelected} disabled={!selectedFurniture} className="rounded bg-[#b85c4b] px-2 py-1 text-white disabled:opacity-40">Hapus furnitur</button></div>
    <div className="absolute bottom-[158px] right-3 z-40 w-[min(440px,calc(100%-24px))] rounded bg-[#183d48]/95 p-1.5 text-[9px] font-bold text-white shadow-lg">
      <div className="mb-1 flex gap-1 overflow-x-auto">{furnitureCategories.map(category => <button key={category} onClick={() => setFurnitureCategory(category)} className={`shrink-0 rounded px-2 py-1 ${furnitureCategory === category ? "bg-[#9ddcd6] text-[#183d48]" : "bg-white/15 hover:bg-white/30"}`}>{category}</button>)}</div>
      <div className="flex gap-1 overflow-x-auto">{furnitureCatalog.filter(item => item.category === furnitureCategory).map(item => <button key={item.label} onClick={() => addFurniture(item)} className="flex shrink-0 items-center gap-1 rounded bg-white/15 px-2 py-1 hover:bg-white/30"><span className="text-base" style={{ color: item.color }}>{item.icon}</span>+ {item.shortLabel}</button>)}</div>
    </div>
    <MaterialShelf visualizer={visualizer} activeSurface={activeSurface} activeTab={activeTab} onTabClick={onTabClick} setActiveSurface={setActiveSurface} onMaterialChange={onMaterialChange} />
  </div>;
}
