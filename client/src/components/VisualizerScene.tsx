import type { CSSProperties, ReactNode } from "react";
import { getVisualizerSceneProfile } from "@shared/scene";

type VisualizerState = {
  wall: string;
  accent: string;
  floor: string;
  trim: string;
  light: string;
  roomTemplate: string;
};

type VisualizerSceneProps = {
  visualizer: VisualizerState;
  projectType: "indoor" | "outdoor";
};

const roomTemplateLabels: Record<string, string> = {
  "living-room": "ruang keluarga",
  bedroom: "kamar tidur",
  kitchen: "dapur",
  office: "kantor",
  "minimal-house": "rumah minimalis",
  "modern-facade": "fasad modern",
  "tropical-villa": "vila tropis",
  "shop-house": "ruko",
};

const plane: CSSProperties = { position: "absolute", transformStyle: "preserve-3d", backfaceVisibility: "visible" };

function Sofa({ accent }: { accent: string }) {
  return <div className="absolute left-[28%] top-[41%] h-[92px] w-[235px]" style={{ ...plane, transform: "translateZ(54px)" }}>
    <div className="absolute bottom-0 left-0 h-12 w-full rounded-[18px] border-4 border-black/10 bg-white shadow-[0_18px_13px_rgba(32,44,46,.3)]" />
    <div className="absolute bottom-10 left-3 h-16 w-[calc(100%-24px)] rounded-[16px] border-4 border-black/10 bg-white shadow-inner" />
    <div className="absolute bottom-12 left-5 h-14 w-14 rounded-xl border-2 border-black/10" style={{ background: accent }} />
    <div className="absolute bottom-12 left-[74px] h-14 w-14 rounded-xl border-2 border-black/10 bg-[#f7f5ef]" />
    <div className="absolute bottom-12 right-5 h-14 w-14 rounded-xl border-2 border-black/10 bg-[#f7f5ef]" />
    <div className="absolute bottom-[-19px] left-7 h-5 w-4 rounded-b bg-[#6c5242]" /><div className="absolute bottom-[-19px] right-7 h-5 w-4 rounded-b bg-[#6c5242]" />
  </div>;
}

function CoffeeTable() {
  return <div className="absolute left-[47%] top-[59%] h-[88px] w-[145px]" style={{ ...plane, transform: "translateZ(72px)" }}>
    <div className="absolute left-1/2 top-0 h-7 w-[145px] -translate-x-1/2 rounded-[50%] border-4 border-black/15 bg-[#2f3132] shadow-[0_15px_11px_rgba(32,44,46,.32)]" />
    <div className="absolute left-[27%] top-5 h-16 w-3 rotate-[8deg] bg-[#4d4038]" /><div className="absolute right-[27%] top-5 h-16 w-3 -rotate-[8deg] bg-[#4d4038]" />
  </div>;
}

function AccentChair({ color, className }: { color: string; className: string }) {
  return <div className={`absolute h-[82px] w-[70px] ${className}`} style={{ ...plane, transform: "translateZ(54px)" }}>
    <div className="absolute bottom-0 left-0 h-10 w-full rounded-xl border-4 border-black/10 shadow-[0_14px_10px_rgba(32,44,46,.26)]" style={{ background: color }} />
    <div className="absolute bottom-8 left-1 h-14 w-[calc(100%-8px)] rounded-xl border-4 border-black/10" style={{ background: color }} />
    <div className="absolute bottom-[-16px] left-3 h-4 w-3 bg-[#695346]" /><div className="absolute bottom-[-16px] right-3 h-4 w-3 bg-[#695346]" />
  </div>;
}

function Plant() {
  return <div className="absolute bottom-[13%] left-[10%] h-[115px] w-[72px]" style={{ ...plane, transform: "translateZ(42px)" }}>
    <div className="absolute bottom-0 left-1/2 h-10 w-12 -translate-x-1/2 rounded-b-[22px] rounded-t-md bg-[#b56e4e] shadow-[0_14px_11px_rgba(32,44,46,.25)]" />
    <div className="absolute bottom-8 left-1/2 h-20 w-2 -translate-x-1/2 rotate-[18deg] rounded-full bg-[#5c713e]" />
    <div className="absolute bottom-12 left-1 h-10 w-6 -rotate-[35deg] rounded-[100%_0] bg-[#78915c]" /><div className="absolute bottom-16 right-0 h-11 w-7 rotate-[35deg] rounded-[0_100%] bg-[#6f8952]" /><div className="absolute bottom-20 left-7 h-10 w-6 -rotate-[8deg] rounded-[100%_0] bg-[#91a96b]" />
  </div>;
}

function Window({ wall }: { wall: string }) {
  return <div className="absolute left-[13%] top-[12%] h-[148px] w-[220px] overflow-hidden rounded-sm border-[7px] border-[#f8f8f2] bg-[#9cc3c6] shadow-[inset_0_0_24px_rgba(24,61,72,.28),0_14px_16px_rgba(32,44,46,.2)]">
    <div className="absolute inset-0 bg-gradient-to-br from-[#dbeee7]/80 via-[#8db8ba]/70 to-[#6b8e8f]/70" /><div className="absolute inset-y-0 left-1/2 w-1 bg-white/75" /><div className="absolute inset-x-0 top-1/2 h-1 bg-white/70" />
    <div className="absolute bottom-0 left-0 right-0 h-8" style={{ background: wall, opacity: .45 }} />
  </div>;
}

function FloorPlan({ accent, floor }: { accent: string; floor: string }) {
  return <div className="absolute bottom-5 right-5 z-20 w-[210px] rounded-xl border-4 border-white/90 bg-white p-2 shadow-[0_16px_30px_rgba(24,61,72,.25)] sm:w-[235px]">
    <div className="flex items-center justify-between px-2 pb-2 text-[9px] font-black uppercase tracking-[.16em] text-[#183d48]"><span>Denah 2D</span><span className="rounded bg-[#d9f0e8] px-1.5 py-1 text-[#0b6970]">aktif</span></div>
    <div className="relative h-[130px] overflow-hidden border-[5px] border-[#d6d2c9]" style={{ background: floor }}>
      <div className="absolute inset-3 border-2 border-[#f8f8f2] bg-white/25" />
      <div className="absolute left-[22%] top-[18%] h-8 w-[58%] rounded bg-white shadow-sm" />
      <div className="absolute left-[42%] top-[52%] h-5 w-[31%] rounded-sm bg-[#303234]" />
      <div className="absolute left-[26%] top-[67%] h-4 w-11 rounded-full bg-[#9a9b95]" />
      <div className="absolute right-[10%] top-[7%] h-7 w-7 rounded-full" style={{ background: accent }} />
      <div className="absolute bottom-1 left-1/2 h-2 w-12 -translate-x-1/2 bg-[#f8f8f2]" />
    </div>
    <span className="mt-2 block text-center text-[9px] font-semibold text-slate-500">Ruang keluarga · tampilan atas</span>
  </div>;
}

function OutdoorProps({ accent }: { accent: string }) {
  return <>
    <div className="absolute right-[14%] top-[9%] h-[150px] w-[240px]" style={{ ...plane, transform: "translateZ(34px)" }}><div className="absolute inset-0 rounded-sm border-8 border-white/70 bg-[#9eb7ae]/50 shadow-[0_15px_16px_rgba(32,44,46,.22)]" /><div className="absolute inset-4 border-2 border-white/50" /></div>
    <div className="absolute bottom-[13%] left-[27%] h-[90px] w-[120px]" style={{ ...plane, transform: "translateZ(62px)" }}><div className="absolute bottom-0 left-1/2 h-11 w-24 -translate-x-1/2 rounded-t-[50%] bg-[#788b70] shadow-[0_15px_12px_rgba(32,44,46,.25)]" /><div className="absolute bottom-7 left-1/2 h-16 w-3 -translate-x-1/2 bg-[#6b503b]" /><div className="absolute bottom-12 left-0 h-12 w-8 -rotate-[35deg] rounded-[100%_0]" style={{ background: accent }} /><div className="absolute bottom-14 right-0 h-12 w-8 rotate-[35deg] rounded-[0_100%]" style={{ background: accent }} /></div>
  </>;
}

export default function VisualizerScene({ visualizer, projectType }: VisualizerSceneProps) {
  const isOutdoor = projectType === "outdoor";
  const sceneProfile = getVisualizerSceneProfile(projectType, visualizer.roomTemplate);
  const lightFilter = visualizer.light === "night" ? "brightness(.72) saturate(.82)" : visualizer.light === "sunset" ? "sepia(.1) saturate(1.18)" : "none";
  const roomLabel = sceneProfile.projectType === "outdoor" ? "FASAD / LUAR RUANGAN" : "RUANG / DALAM RUANGAN";
  const templateLabel = roomTemplateLabels[visualizer.roomTemplate] || visualizer.roomTemplate.replaceAll("-", " ");
  const floorTexture = `linear-gradient(135deg, ${visualizer.floor}, ${visualizer.floor}cc)`;
  const backWallTexture = `linear-gradient(145deg, ${visualizer.wall}, ${visualizer.wall}dd)`;
  const sideWallTexture = `linear-gradient(155deg, ${visualizer.accent}, ${visualizer.accent}cc)`;
  const sceneStyle: CSSProperties = { transform: "rotateX(58deg) rotateZ(-45deg) rotateY(0deg)", filter: lightFilter };
  const tilePattern = "linear-gradient(90deg,rgba(255,255,255,.2) 1px,transparent 1px),linear-gradient(rgba(255,255,255,.16) 1px,transparent 1px)";
  const children: ReactNode = isOutdoor ? <OutdoorProps accent={visualizer.accent} /> : <><Window wall={visualizer.wall} /><Sofa accent={visualizer.accent} /><CoffeeTable /><AccentChair color={visualizer.accent} className="left-[13%] top-[48%]" /><AccentChair color={visualizer.trim} className="left-[67%] top-[46%]" /><Plant /></>;

  return <div className="relative min-h-[670px] overflow-hidden rounded-2xl border border-[#b9d9d5] bg-[radial-gradient(circle_at_22%_8%,#fff_0,#e5f3ef_38%,#b9ded8_100%)] p-4 shadow-[14px_14px_0_#c2e4df] sm:p-7">
    <div className="absolute inset-0 opacity-25" style={{ backgroundImage: "linear-gradient(#7fc2ba 1px,transparent 1px),linear-gradient(90deg,#7fc2ba 1px,transparent 1px)", backgroundSize: "34px 34px" }} />
    <div className="absolute left-5 top-5 z-30 rounded-full border border-white/70 bg-white/80 px-3 py-1.5 text-[10px] font-black tracking-[.15em] text-[#183d48] shadow-sm sm:left-7 sm:top-7">{roomLabel}</div>
    <div className="absolute right-5 top-5 z-30 rounded-full bg-[#183d48]/90 px-3 py-1.5 text-[10px] font-bold text-white shadow-lg sm:right-7 sm:top-7">MODE 3D · {templateLabel}</div>
    <div className="relative mx-auto mt-12 h-[570px] w-full max-w-[930px] [perspective:1800px] sm:mt-5" style={{ perspective: "1800px" }}>
      <div className="pointer-events-none absolute left-[18%] top-[10%] z-0 h-[245px] w-[68%] border-8 border-white/70 shadow-[0_22px_25px_rgba(24,61,72,.18)]" style={{ background: backWallTexture, clipPath: "polygon(0 0,100% 0,84% 100%,16% 100%)" }}>
        <div className="absolute bottom-0 left-0 right-0 h-5" style={{ background: visualizer.trim }} />
        {!isOutdoor && <div className="absolute left-[15%] top-[13%] h-[48%] w-[29%] overflow-hidden border-[6px] border-white/80 bg-[#9cc3c6]/75"><div className="absolute inset-y-0 left-1/2 w-1 bg-white/75" /><div className="absolute inset-x-0 top-1/2 h-1 bg-white/70" /></div>}
      </div>
      <div className="pointer-events-none absolute left-[8%] top-[15%] z-0 h-[330px] w-[25%] border-8 border-white/60 shadow-[-18px_23px_24px_rgba(24,61,72,.18)]" style={{ background: sideWallTexture, clipPath: "polygon(0 12%,100% 0,100% 100%,0 88%)" }}>
        <div className="absolute bottom-0 left-0 right-0 h-5" style={{ background: visualizer.trim }} />
      </div>
      <div className="absolute z-10 left-1/2 top-[53%] h-[410px] w-[650px] -translate-x-1/2 -translate-y-1/2 [transform-style:preserve-3d]" style={sceneStyle}>
        <div className="absolute left-1/2 top-1/2 h-[470px] w-[700px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[3px] border-[10px] border-white/75 shadow-[0_42px_42px_rgba(24,61,72,.3)]" style={{ ...plane, backgroundColor: visualizer.floor, backgroundImage: tilePattern, backgroundSize: "82px 82px", transform: "translateZ(0)" }}>
          <div className="absolute inset-[7%] border border-white/30" /><div className="absolute left-[16%] top-[19%] h-[43%] w-[48%] rounded-full bg-[#c9c6bc]/50 shadow-[0_28px_18px_rgba(32,44,46,.18)]" />
        </div>
        {children}
      </div>
    </div>
    <div className="absolute bottom-5 left-5 z-20 flex items-center gap-2 rounded-full border border-white/70 bg-white/80 px-3 py-2 text-[10px] font-bold text-[#183d48] shadow-sm sm:bottom-7 sm:left-7"><span className="h-2 w-2 rounded-full bg-[#ef765e]" /> Pratinjau ruang interaktif</div>
    {!isOutdoor && <FloorPlan accent={visualizer.accent} floor={visualizer.floor} />}
  </div>;
}
