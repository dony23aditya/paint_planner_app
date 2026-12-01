import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { PointerEvent as ReactPointerEvent, WheelEvent } from "react";
import { clampVisualizerZoom, getVisualizerOrbitPosition, getVisualizerRoomGeometry } from "@shared/scene";

type VisualizerState = { wall: string; accent: string; floor: string; trim: string; light: string; roomTemplate: string };
type MaterialSurface = "wall" | "accent" | "trim";
type PaintCatalogItem = { productId: string; name: string; type: string; coverage: number; sizes: number[]; pricePerLitre: number; region?: string };
export type VisualizerCameraState = { yaw: number; pitch: number; zoom: number };
export type VisualizerFurniture = { id: string; label: string; icon: string; x: number; y: number; color: string };
type VisualizerSceneProps = {
  visualizer: VisualizerState;
  projectType: "indoor" | "outdoor";
  cameraState?: VisualizerCameraState;
  furnitureState?: VisualizerFurniture[];
  onCameraChange?: (camera: VisualizerCameraState) => void;
  onFurnitureChange?: (furniture: VisualizerFurniture[]) => void;
  onMaterialChange?: (surface: MaterialSurface, color: string) => void;
  onRoomTemplateChange?: (roomTemplate: string) => void;
  onLightChange?: (light: string) => void;
  onSave?: () => void;
  paintCatalog?: PaintCatalogItem[];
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
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sceneRef = useRef<{ renderer: THREE.WebGLRenderer; scene: THREE.Scene; camera: THREE.PerspectiveCamera; floor: THREE.Mesh; backWall: THREE.Mesh; sideWall: THREE.Mesh; trim: THREE.Mesh; roomGroups: Record<string, THREE.Group> } | null>(null);
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    const scene = new THREE.Scene();
    scene.background = new THREE.Color("#b8a99a");
    const camera3d = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera3d.position.set(7.6, 5.8, 8.4);
    camera3d.lookAt(0, 1.5, 0);
    scene.add(new THREE.HemisphereLight("#fff7e7", "#64584e", 2.1));
    const key = new THREE.DirectionalLight("#fff5df", 3.4); key.position.set(-4, 9, 5); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key);
    const fill = new THREE.PointLight("#bcd8ff", 1.1, 16); fill.position.set(3, 4, 3); scene.add(fill);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(10, 8), new THREE.MeshStandardMaterial({ color: visualizer.floor, roughness: .72 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    const wallMaterial = new THREE.MeshBasicMaterial({ color: visualizer.wall, side: THREE.DoubleSide });
    const backWall = new THREE.Mesh(new THREE.PlaneGeometry(10, 5.4), wallMaterial); backWall.position.set(0, 2.7, -4); scene.add(backWall);
    const sideWall = new THREE.Mesh(new THREE.PlaneGeometry(8, 5.4), wallMaterial); sideWall.rotation.y = Math.PI / 2; sideWall.position.set(-5, 2.7, 0); scene.add(sideWall);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(10, .12, .12), new THREE.MeshStandardMaterial({ color: visualizer.trim, roughness: .5 })); trim.position.set(0, .16, -3.92); scene.add(trim);
    const roomGroups = { "living-room": new THREE.Group(), bathroom: new THREE.Group(), kitchen: new THREE.Group(), terrace: new THREE.Group() };
    Object.entries(roomGroups).forEach(([id, group]) => { group.name = `${id}-geometry`; scene.add(group); });
    const box = (size: [number, number, number], color: string, position: [number, number, number], parent: THREE.Object3D = scene, roughness = .62) => { const mesh = new THREE.Mesh(new THREE.BoxGeometry(...size), new THREE.MeshStandardMaterial({ color, roughness })); mesh.position.set(...position); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh; };
    const cylinder = (radius: number, height: number, color: string, position: [number, number, number], parent: THREE.Object3D, radial = 24) => { const mesh = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, radial), new THREE.MeshStandardMaterial({ color, roughness: .55 })); mesh.position.set(...position); mesh.castShadow = true; mesh.receiveShadow = true; parent.add(mesh); return mesh; };
    const sphere = (scale: [number, number, number], color: string, position: [number, number, number], parent: THREE.Object3D) => { const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), new THREE.MeshStandardMaterial({ color, roughness: .65 })); mesh.scale.set(...scale); mesh.position.set(...position); mesh.castShadow = true; parent.add(mesh); return mesh; };
    const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.7), new THREE.MeshStandardMaterial({ color: "#b9ab99", roughness: 1 })); rug.rotation.x = -Math.PI / 2; rug.position.set(-.2, .035, .9); rug.receiveShadow = true; roomGroups["living-room"].add(rug);
    // Ruang keluarga: sofa menghadap TV wall, buffet rendah, rak buku tinggi, meja kopi, dan kursi aksen.
    box([3.2, .65, 1.05], "#e8dfd0", [-1.45, .65, 1.55], roomGroups["living-room"]); box([3.2, 1.05, .18], "#e8dfd0", [-1.45, 1.22, 1.92], roomGroups["living-room"]); box([.18, 1.05, 1.05], "#e8dfd0", [-2.98, 1.0, 1.55], roomGroups["living-room"]); box([1.45, .62, 1.0], "#c7b7a0", [1.25, .62, 1.7], roomGroups["living-room"]); box([1.45, .9, .16], "#c7b7a0", [1.25, 1.02, 2.05], roomGroups["living-room"]); box([1.9, .28, .75], "#513a2f", [.55, .58, .65], roomGroups["living-room"]); cylinder(.06, .55, "#352b27", [.05, .28, .37], roomGroups["living-room"]); cylinder(.06, .55, "#352b27", [1.05, .28, .37], roomGroups["living-room"]); box([3.1, .48, .42], "#5e4335", [1.65, .38, -3.45], roomGroups["living-room"]); box([2.7, 1.55, .10], "#222c31", [1.65, 1.65, -3.38], roomGroups["living-room"]); box([.8, 2.9, .42], "#6b4d3c", [3.85, 1.48, -3.38], roomGroups["living-room"]); for (const y of [.55, 1.25, 1.95, 2.65]) box([.68, .06, .36], "#d4bea0", [3.85, y, -3.08], roomGroups["living-room"]); for (const x of [-1.2, -.2, .8]) box([.12, .32, .32], x === -.2 ? "#7f9b86" : "#b8775e", [3.85, 1.28, -3.0], roomGroups["living-room"]); const livingPlant = sphere([.32, .55, .32], "#5a805f", [3.35, .62, -2.15], roomGroups["living-room"]); cylinder(.28, .48, "#bf9c78", [3.35, .25, -2.15], roomGroups["living-room"]);
    // Kamar mandi: bathtub, shower box kaca, vanity, wastafel, toilet, dan cermin.
    box([2.35, .34, 1.15], "#f5f3ed", [-1.75, .32, .9], roomGroups.bathroom); box([2.05, .12, .8], "#9cc8ce", [-1.75, .51, .9], roomGroups.bathroom); box([.10, .24, 1.2], "#cbd4d2", [-2.82, .45, .9], roomGroups.bathroom); box([.10, .24, 1.2], "#cbd4d2", [-.68, .45, .9], roomGroups.bathroom); box([1.5, 2.25, .06], "#a8c7c8", [2.35, 1.35, -3.55], roomGroups.bathroom, .18); box([.06, 2.35, 1.25], "#c8d6d5", [1.62, 1.35, -3.05], roomGroups.bathroom, .18); box([.06, 2.35, 1.25], "#c8d6d5", [3.08, 1.35, -3.05], roomGroups.bathroom, .18); box([1.5, .06, 1.25], "#f5f3ed", [2.35, .08, -3.05], roomGroups.bathroom); cylinder(.06, .42, "#a9b9b5", [2.35, 2.42, -3.05], roomGroups.bathroom); cylinder(.20, .06, "#a9b9b5", [2.35, 2.22, -3.05], roomGroups.bathroom); box([1.35, .66, .68], "#6e5140", [-3.25, .42, -2.3], roomGroups.bathroom); box([1.48, .08, .72], "#eeeae1", [-3.25, .78, -2.3], roomGroups.bathroom); sphere([.34, .14, .25], "#d9eef0", [-3.25, .86, -2.3], roomGroups.bathroom); box([1.25, 1.15, .08], "#dde7e5", [-3.25, 1.85, -3.72], roomGroups.bathroom); box([.72, .55, .68], "#f8f6ef", [3.45, .34, -1.75], roomGroups.bathroom); sphere([.42, .35, .45], "#f8f6ef", [3.45, .62, -1.75], roomGroups.bathroom);
    // Dapur: kitchen set linear dengan kabinet atas/bawah, island, sink, cooktop, dan kulkas.
    box([4.9, .7, .62], "#51443d", [.25, .52, -3.25], roomGroups.kitchen); box([5.05, .12, .78], "#e8e0d0", [.25, .93, -3.25], roomGroups.kitchen); for (const x of [-1.65, -.55, .55, 1.65]) box([.82, .05, .52], "#806451", [x, .52, -2.9], roomGroups.kitchen); for (const x of [-1.6, -.45, .7, 1.85]) box([.78, .9, .36], "#69716d", [x, 2.05, -3.32], roomGroups.kitchen); box([.95, .04, .5], "#93aaa6", [-.55, 1.02, -3.25], roomGroups.kitchen); cylinder(.08, .45, "#667875", [-.55, 1.28, -3.25], roomGroups.kitchen); box([.42, .03, .42], "#20282a", [.75, 1.02, -3.25], roomGroups.kitchen); box([2.1, .78, 1.45], "#6d4b39", [-1.25, .48, .35], roomGroups.kitchen); box([2.3, .12, 1.55], "#ddd0ba", [-1.25, .93, .35], roomGroups.kitchen); box([.55, .04, .55], "#22282a", [-1.45, 1.02, .35], roomGroups.kitchen); box([.35, .04, .35], "#22282a", [-.75, 1.02, .35], roomGroups.kitchen); for (const x of [-1.9, -.6]) cylinder(.05, .62, "#3d302a", [x, .18, .05], roomGroups.kitchen); box([1.0, 2.4, .75], "#8c8d86", [3.55, 1.25, -2.65], roomGroups.kitchen); box([.75, .05, .5], "#22272b", [3.55, 2.0, -2.65], roomGroups.kitchen);
    // Teras: dua kursi berdampingan, meja tengah bundar, dan planter; tanpa tiang placeholder.
    for (const x of [-2.15, 2.05]) { box([1.1, .28, 1.0], "#d8c8b4", [x, .62, .8], roomGroups.terrace); box([1.1, 1.05, .14], "#d8c8b4", [x, 1.1, 1.18], roomGroups.terrace); for (const dx of [-.38, .38]) cylinder(.05, .55, "#634b3a", [x + dx, .28, .55], roomGroups.terrace); } cylinder(.58, .12, "#704d3b", [-.05, .78, .85], roomGroups.terrace); for (const x of [-.42, .42]) cylinder(.05, .62, "#604535", [-.05 + x, .45, .85], roomGroups.terrace); cylinder(.38, .7, "#b98e68", [-3.65, .38, -.95], roomGroups.terrace); sphere([.42, .72, .42], "#5c8660", [-3.65, 1.05, -.95], roomGroups.terrace);
    sceneRef.current = { renderer, scene, camera: camera3d, floor, backWall, sideWall, trim, roomGroups };
    const resize = () => { const rect = canvas.getBoundingClientRect(); renderer.setSize(rect.width, rect.height, false); camera3d.aspect = rect.width / Math.max(rect.height, 1); camera3d.updateProjectionMatrix(); };
    resize(); window.addEventListener("resize", resize);
    let frame = 0; const render = () => { frame = requestAnimationFrame(render); renderer.render(scene, camera3d); }; render();
    return () => { cancelAnimationFrame(frame); window.removeEventListener("resize", resize); renderer.dispose(); scene.traverse(object => { const mesh = object as THREE.Mesh; mesh.geometry?.dispose?.(); if (Array.isArray(mesh.material)) mesh.material.forEach(material => material.dispose()); else mesh.material?.dispose?.(); }); sceneRef.current = null; };
  }, []);
  useEffect(() => {
    const state = sceneRef.current; if (!state) return;
    const setColor = (mesh: THREE.Mesh, color: string) => { const material = mesh.material as THREE.MeshStandardMaterial; material.color.set(color); };
    setColor(state.floor, visualizer.floor); setColor(state.backWall, visualizer.wall); setColor(state.sideWall, visualizer.wall); setColor(state.trim, visualizer.trim);
    const roomGeometry = getVisualizerRoomGeometry(visualizer.roomTemplate);
    Object.entries(state.roomGroups).forEach(([id, group]) => { group.visible = id === roomGeometry.id; });
    const target = new THREE.Vector3(0, 1.5, 0);
    const orbit = getVisualizerOrbitPosition(camera);
    state.camera.position.set(orbit.x, orbit.y, orbit.z);
    state.camera.lookAt(target);
    state.scene.background = new THREE.Color(visualizer.light === "night" ? "#202a35" : visualizer.light === "sunset" ? "#c28f72" : "#b8a99a");
  }, [visualizer, camera]);
  return <div onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerLeave={onPointerUp} onWheel={onWheel} className={`relative h-[380px] overflow-hidden rounded-xl border border-[#66796e] bg-[#b8a99a] ${dragging ? "cursor-grabbing" : "cursor-grab"}`}><canvas ref={canvasRef} className="absolute inset-0 h-full w-full" /><span className="absolute left-3 top-3 rounded-md bg-[#173d48]/85 px-2 py-1 text-[10px] font-bold tracking-[.12em] text-white">{roomLabel}</span><span className="absolute right-3 top-3 rounded-md bg-white/85 px-2 py-1 text-[10px] font-bold text-[#173d48]">WebGL 3D · Seret orbit · Scroll zoom</span><span className="absolute bottom-3 left-3 rounded-md bg-white/85 px-2 py-1 text-[10px] font-bold text-[#173d48]">Dinding aktif · {visualizer.wall.toUpperCase()}</span></div>;
}

export default function VisualizerScene({ visualizer, projectType, cameraState, furnitureState, onCameraChange, onFurnitureChange, onMaterialChange, onRoomTemplateChange, onLightChange, onSave, paintCatalog }: VisualizerSceneProps) {
  void furnitureState; void onFurnitureChange;
  const defaultCamera: VisualizerCameraState = { yaw: -10, pitch: 12, zoom: 1 };
  const camera = cameraState || defaultCamera;
  const [activeTab, setActiveTab] = useState<"perspective" | "front" | "top">("perspective");
  const [materialSearch, setMaterialSearch] = useState("");
  const [dragging, setDragging] = useState(false);
  const dragRef = useRef<{ x: number; y: number; yaw: number; pitch: number } | null>(null);
  const room = rooms.find(item => item.id === visualizer.roomTemplate) || rooms[2];
  const catalogMaterials = useMemo(() => (paintCatalog?.length ? paintCatalog.map(item => ({ name: item.name, code: item.productId, type: item.type, color: item.type.toLowerCase().includes("primer") ? "#b9a38f" : item.type.toLowerCase().includes("outdoor") ? "#8c9b8c" : "#e8ddce", stock: item.coverage, price: `Rp ${item.pricePerLitre.toLocaleString("id-ID")}/L` })) : materials), [paintCatalog]);
  const filteredMaterials = useMemo(() => catalogMaterials.filter(item => `${item.name} ${item.type}`.toLowerCase().includes(materialSearch.toLowerCase())), [catalogMaterials, materialSearch]);
  const startDrag = (event: ReactPointerEvent<HTMLDivElement>) => { event.currentTarget.setPointerCapture?.(event.pointerId); setDragging(true); dragRef.current = { x: event.clientX, y: event.clientY, yaw: camera.yaw, pitch: camera.pitch }; };
  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => { if (!dragRef.current) return; const drag = dragRef.current; onCameraChange?.({ ...camera, yaw: drag.yaw + (event.clientX - drag.x) * .22, pitch: Math.max(-2, Math.min(28, drag.pitch - (event.clientY - drag.y) * .12)) }); };
  const endDrag = (event?: ReactPointerEvent<HTMLDivElement>) => { if (event?.currentTarget.hasPointerCapture?.(event.pointerId)) event.currentTarget.releasePointerCapture?.(event.pointerId); dragRef.current = null; setDragging(false); };
  const zoom = (event: WheelEvent<HTMLDivElement>) => { event.preventDefault(); onCameraChange?.({ ...camera, zoom: clampVisualizerZoom(camera.zoom + (event.deltaY > 0 ? -.05 : .05)) }); };
  const setView = (view: "perspective" | "front" | "top") => { setActiveTab(view); onCameraChange?.(view === "front" ? { ...camera, yaw: 0, pitch: 2 } : view === "top" ? { ...camera, yaw: 0, pitch: 52 } : { ...camera, yaw: -10, pitch: 12 }); };
  const chooseRoom = (id: string) => { onRoomTemplateChange?.(id); };
  const chooseMaterial = (color: string) => onMaterialChange?.("wall", color);
  return <div className="overflow-hidden rounded-2xl border border-[#d9d1c5] bg-[#fbfaf7] text-[#253d43] shadow-[0_18px_45px_rgba(38,54,55,.12)]">
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e6dfd5] bg-white px-4 py-3"><div><span className="text-[10px] font-bold uppercase tracking-[.2em] text-[#72928c]">Material explorer</span><h2 className="text-xl font-black">Visualiser Ruangan <em className="font-serif font-normal text-[#72928c]">3D</em></h2></div><div className="flex flex-wrap gap-2"><button className="rounded-lg border border-[#d7ded9] bg-white px-3 py-2 text-xs font-bold">Bandingkan sebelum/sesudah</button><button onClick={onSave} className="rounded-lg bg-[#21444a] px-3 py-2 text-xs font-bold text-white">Simpan proyek</button></div></div>
    <div className="border-b border-[#e6dfd5] px-4 pb-4 pt-4"><div className="mb-2 flex items-center justify-between"><span className="text-[10px] font-bold uppercase tracking-[.18em] text-[#87918c]">01 · Pilih ruangan</span><span className="text-xs text-[#87918c]">{projectType === "outdoor" ? "Fasad luar" : "Ruang interior"}</span></div><div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{rooms.map(item => <button key={item.id} onClick={() => chooseRoom(item.id)} className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-left transition ${room.id === item.id ? "border-[#71988f] bg-[#e8f1ed] shadow-sm" : "border-[#e5ded3] bg-white hover:border-[#b6cbc3]"}`}><span className="grid h-8 w-8 place-items-center rounded-md bg-[#eee9df] text-lg">{item.icon}</span><span><strong className="block text-xs">{item.label}</strong><small className="text-[10px] text-[#89928d]">{item.subtitle}</small></span></button>)}</div></div>
    <div className="grid gap-4 p-4 lg:grid-cols-[minmax(0,1fr)_260px]"><div><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><div><strong className="text-sm">{room.label}</strong><span className="ml-2 text-xs text-[#89928d]">3,1 × 4,0 m · 12,4 m² · Cahaya siang</span></div><div className="flex items-center gap-1 rounded-lg border border-[#e1dad0] bg-white p-1">{(["perspective", "front", "top"] as const).map(view => <button key={view} onClick={() => setView(view)} className={`rounded px-2 py-1 text-[10px] font-bold capitalize ${activeTab === view ? "bg-[#21444a] text-white" : "text-[#74817d]"}`}>{view === "perspective" ? "Perspektif" : view === "front" ? "Depan" : "Atas"}</button>)}<span className="ml-2 border-l px-2 text-[10px] font-bold text-[#74817d]">{Math.round(camera.zoom * 100)}%</span></div></div><RoomScene visualizer={visualizer} camera={camera} roomLabel={room.label} dragging={dragging} onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onWheel={zoom} /></div>
      <aside className="rounded-xl border border-[#e1dad0] bg-white p-4"><div className="flex items-center justify-between"><div><span className="text-[10px] font-bold uppercase tracking-[.18em] text-[#87918c]">02 · Inspector cat dinding</span><h3 className="mt-1 text-lg font-black">Pilih warna dinding</h3></div><button onClick={() => onCameraChange?.(defaultCamera)} className="text-lg text-[#87918c]">↺</button></div><div className="mt-4 rounded-lg bg-[#f7f5f0] p-3"><span className="text-[10px] font-bold uppercase text-[#8b9590]">Diterapkan ke dinding</span><div className="mt-2 flex items-center gap-3"><span className="h-11 w-11 rounded-lg border border-white shadow" style={{ backgroundColor: visualizer.wall }} /><span><strong className="block text-sm">Cat dinding aktif</strong><small className="font-mono text-[10px] text-[#87918c]">{visualizer.wall.toUpperCase()}</small></span></div></div><label className="mt-4 block text-xs font-bold">Skala tekstur <input type="range" className="mt-2 w-full accent-[#628e83]" defaultValue="48" /></label><label className="mt-4 block text-xs font-bold">Kilap <input type="range" className="mt-2 w-full accent-[#628e83]" defaultValue="64" /></label><div className="mt-4 grid grid-cols-4 gap-1">{palette.map(color => <button key={color} onClick={() => chooseMaterial(color)} aria-label={`Gunakan warna ${color}`} className={`h-8 rounded border-2 border-white shadow ${visualizer.wall === color ? "ring-2 ring-[#21444a]" : ""}`} style={{ backgroundColor: color }} />)}</div><label className="mt-4 block text-xs font-bold">Warna khusus<input type="color" value={visualizer.wall} onChange={event => chooseMaterial(event.target.value)} className="mt-2 h-9 w-full cursor-pointer rounded bg-transparent" /></label><div className="mt-4 grid grid-cols-3 gap-1">{(["day", "sunset", "night"] as const).map(light => <button key={light} onClick={() => onLightChange?.(light)} className={`rounded border py-1 text-[10px] font-bold capitalize ${visualizer.light === light ? "border-[#71988f] bg-[#e8f1ed]" : "border-[#e5ded3]"}`}>{light === "day" ? "Siang" : light === "sunset" ? "Senja" : "Malam"}</button>)}</div></aside></div>
    <div className="border-t border-[#e6dfd5] bg-white p-4"><div className="flex flex-wrap items-end justify-between gap-3"><div><span className="text-[10px] font-bold uppercase tracking-[.18em] text-[#87918c]">03 · Katalog cat</span><h3 className="mt-1 text-lg font-black">Pilih cat untuk dinding</h3></div><input value={materialSearch} onChange={event => setMaterialSearch(event.target.value)} placeholder="Cari cat..." className="rounded-lg border border-[#ded8cf] px-3 py-2 text-xs outline-none focus:border-[#71988f]" /></div><div className="mt-3 flex gap-3 overflow-x-auto pb-1">{filteredMaterials.map(item => <button key={item.code} onClick={() => chooseMaterial(item.color)} className="min-w-[190px] rounded-xl border border-[#e4ded5] bg-[#fbfaf7] p-2 text-left transition hover:-translate-y-0.5 hover:shadow-md"><div className="h-14 rounded-lg" style={{ backgroundColor: item.color }} /><span className="mt-2 block text-[10px] font-bold uppercase text-[#87918c]">{item.type}</span><strong className="block text-xs">{item.name}</strong><span className="block text-[10px] text-[#87918c]">{item.code} · {item.stock} tersedia</span><span className="mt-1 block text-xs font-bold">{item.price}</span></button>)}</div></div>
  </div>;
}
