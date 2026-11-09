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

type VisualizerSceneProps = {
  visualizer: VisualizerState;
  projectType: "indoor" | "outdoor";
};

const plane: CSSProperties = { position: "absolute", transformStyle: "preserve-3d", backfaceVisibility: "hidden" };
const roomTemplateLabels: Record<string, string> = {
  "living-room": "ruang-keluarga",
  bedroom: "kamar-tidur",
  kitchen: "dapur",
  office: "kantor",
  "minimal-house": "rumah-minimalis",
  "modern-facade": "fasad-modern",
  "tropical-villa": "vila-tropis",
  "shop-house": "ruko",
};

export default function VisualizerScene({ visualizer, projectType }: VisualizerSceneProps) {
  const isOutdoor = projectType === "outdoor";
  const sceneProfile = getVisualizerSceneProfile(projectType, visualizer.roomTemplate);
  const lightFilter = visualizer.light === "night" ? "brightness(.68) saturate(.86)" : visualizer.light === "sunset" ? "sepia(.12) saturate(1.16)" : "none";
  const roomLabel = sceneProfile.projectType === "outdoor" ? "FASAD / LUAR RUANGAN" : "RUANG / DALAM RUANGAN";
  const templateLabel = roomTemplateLabels[visualizer.roomTemplate] || visualizer.roomTemplate.replaceAll("-", " ");
  const wallTexture = `linear-gradient(135deg, ${visualizer.wall}, ${visualizer.wall}dd)`;
  const sideTexture = `linear-gradient(160deg, ${visualizer.accent}, ${visualizer.accent}cc)`;
  const floorTexture = `linear-gradient(135deg, ${visualizer.floor}, ${visualizer.floor}cc)`;
  const ceilingTexture = `linear-gradient(135deg, ${visualizer.trim}ee, ${visualizer.trim}99)`;
  const sceneStyle: CSSProperties = { transform: "rotateX(8deg) rotateY(-16deg) rotateZ(-1deg)", filter: lightFilter };

  return (
    <div className="relative min-h-[640px] overflow-hidden rounded-2xl border border-[#b9d9d5] bg-[#d8efeb] p-5 shadow-[14px_14px_0_#c2e4df] sm:p-8">
      <div className="absolute inset-0 opacity-35" style={{ backgroundImage: "linear-gradient(#7fc2ba 1px,transparent 1px),linear-gradient(90deg,#7fc2ba 1px,transparent 1px)", backgroundSize: "34px 34px" }} />
      <div className="absolute left-8 top-7 z-10 rounded-full border border-white/60 bg-white/70 px-3 py-1.5 text-[10px] font-black tracking-[.18em] text-[#183d48] shadow-sm">{roomLabel}</div>
      <div className="absolute bottom-7 right-8 z-10 rounded-full bg-[#183d48]/90 px-3 py-1.5 text-[10px] font-bold text-white shadow-lg">PERSPEKTIF 3D · {templateLabel}</div>
      <div className="relative mx-auto mt-16 h-[470px] w-full max-w-[820px] [perspective:1500px]" style={{ perspective: "1500px" }}>
        <div className="absolute left-1/2 top-1/2 h-[390px] w-[650px] -translate-x-1/2 -translate-y-1/2 [transform-style:preserve-3d]" style={sceneStyle}>
          <div className="absolute left-1/2 top-1/2 h-[390px] w-[650px] -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[4px] border-8 border-white/70 shadow-[0_35px_36px_rgba(24,61,72,.26)]" style={{ ...plane, background: wallTexture, transform: "translateZ(-170px)" }}>
            <div className="absolute inset-0 opacity-20" style={{ backgroundImage: "linear-gradient(90deg,transparent 49%,rgba(255,255,255,.75) 50%,transparent 51%),linear-gradient(transparent 49%,rgba(255,255,255,.4) 50%,transparent 51%)", backgroundSize: "110px 110px" }} />
            <div className="absolute left-[17%] top-[18%] h-[35%] w-[31%] overflow-hidden rounded-md border-[7px] border-white/70 bg-[#80b8c0]/65 shadow-[inset_0_0_26px_rgba(24,61,72,.32),0_16px_18px_rgba(24,61,72,.18)]"><div className="absolute inset-y-0 left-1/2 w-1 bg-white/60" /><div className="absolute inset-x-0 top-1/2 h-1 bg-white/45" /><div className="absolute -bottom-5 left-1/2 h-10 w-2 -translate-x-1/2 rounded-full bg-white/50" /></div>
            <div className="absolute bottom-[12%] right-[15%] h-[42%] w-[18%] rounded-t-[44%] border-[7px] border-white/55 bg-[#183d48]/20 shadow-[14px_15px_20px_rgba(24,61,72,.18)]"><div className="absolute bottom-0 left-1/2 h-[76%] w-[38%] -translate-x-1/2 rounded-t-lg bg-[#ef765e]/75 shadow-lg" /></div>
            <div className="absolute bottom-0 left-0 right-0 h-5" style={{ background: visualizer.trim }} />
          </div>
          <div className="absolute left-1/2 top-1/2 h-[390px] w-[340px] -translate-x-1/2 -translate-y-1/2 border-8 border-white/55 shadow-[-22px_28px_30px_rgba(24,61,72,.18)]" style={{ ...plane, background: sideTexture, transform: "rotateY(90deg) translateZ(-325px)" }}><div className="absolute left-[18%] top-[25%] h-[38%] w-[60%] border-[6px] border-white/45 bg-black/10"><div className="absolute inset-x-0 top-1/2 h-1 bg-white/40" /></div><div className="absolute bottom-[11%] left-[12%] h-[27%] w-[75%] rounded-md border-4 border-white/35 bg-white/10" /></div>
          <div className="absolute left-1/2 top-1/2 h-[390px] w-[340px] -translate-x-1/2 -translate-y-1/2 border-8 border-white/55 shadow-[22px_28px_30px_rgba(24,61,72,.18)]" style={{ ...plane, background: sideTexture, transform: "rotateY(90deg) translateZ(325px)" }}><div className="absolute left-[20%] top-[23%] h-[30%] w-[58%] rounded-md border-[6px] border-white/45 bg-black/10" /><div className="absolute bottom-[9%] left-[12%] h-[28%] w-[76%] rounded-t-[42%] border-4 border-white/35 bg-white/10" /></div>
          <div className="absolute left-1/2 top-1/2 h-[650px] w-[390px] -translate-x-1/2 -translate-y-1/2 border-8 border-white/45 shadow-[0_24px_28px_rgba(24,61,72,.2)]" style={{ ...plane, background: ceilingTexture, transform: "rotateX(90deg) translateZ(-195px)" }}><span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/75 px-3 py-1 text-[10px] font-black tracking-[.16em] text-[#183d48]">PLAFON</span></div>
          <div className="absolute left-1/2 top-1/2 h-[650px] w-[390px] -translate-x-1/2 -translate-y-1/2 overflow-hidden border-8 border-white/40 shadow-[0_26px_30px_rgba(24,61,72,.3)]" style={{ ...plane, background: floorTexture, transform: "rotateX(90deg) translateZ(195px)" }}><div className="absolute inset-0 opacity-30" style={{ backgroundImage: "linear-gradient(90deg,transparent 49%,rgba(255,255,255,.9) 50%,transparent 51%),linear-gradient(transparent 49%,rgba(255,255,255,.7) 50%,transparent 51%)", backgroundSize: "72px 72px" }} /><div className="absolute left-[25%] top-[27%] h-[26%] w-[52%] rounded-full bg-[#ef765e]/60 shadow-[0_22px_20px_rgba(24,61,72,.3)]" /><div className="absolute left-[30%] top-[34%] h-[12%] w-[42%] rounded-full border-4 border-white/45 bg-white/15" /></div>
          <div className="absolute left-[37%] top-[45%] h-[54px] w-[210px]" style={{ ...plane, transform: "translateZ(40px)" }}><div className="absolute bottom-0 left-0 h-9 w-full rounded-t-[42%] border-4 border-[#183d48]/20 bg-[#ef765e] shadow-[0_18px_16px_rgba(24,61,72,.28)]" /><div className="absolute left-5 top-0 h-9 w-[170px] rounded-t-[45%] border-4 border-white/35 bg-[#ef765e]/90" /><div className="absolute bottom-[-28px] left-7 h-8 w-3 bg-[#183d48]/55" /><div className="absolute bottom-[-28px] right-7 h-8 w-3 bg-[#183d48]/55" /></div>
          <div className="absolute left-[56%] top-[62%] h-[110px] w-[150px]" style={{ ...plane, transform: "translateZ(55px)" }}><div className="absolute left-1/2 top-0 h-5 w-[120px] -translate-x-1/2 rounded-full border-4 border-white/45 bg-[#d2ad72] shadow-lg" /><div className="absolute left-1/2 top-4 h-[70px] w-3 -translate-x-1/2 bg-[#8f693f]" /><div className="absolute bottom-0 left-[13%] h-3 w-4/5 rounded-full bg-[#8f693f]/80" /></div>
          {!isOutdoor && <div className="absolute left-[7%] top-[65%] h-[95px] w-[70px]" style={{ ...plane, transform: "translateZ(32px)" }}><div className="absolute bottom-0 left-1/2 h-16 w-8 -translate-x-1/2 rounded-t-full bg-[#6d4935] shadow-lg" /><div className="absolute left-1/2 top-0 h-14 w-14 -translate-x-1/2 rounded-full bg-[#7caa7a]/80 shadow-[0_14px_14px_rgba(24,61,72,.2)]" /></div>}
          {isOutdoor && <div className="absolute left-[55%] top-[3%] h-[100px] w-[150px]" style={{ ...plane, transform: "translateZ(12px)" }}><div className="absolute inset-x-0 bottom-0 h-11 border-4 border-white/45 bg-[#183d48]/70" /><div className="absolute bottom-8 left-2 h-12 w-12 bg-[#ef765e]/80" /><div className="absolute bottom-8 right-2 h-12 w-12 bg-[#ef765e]/80" /></div>}
          <div className="absolute left-[44%] top-[-11%] h-8 w-24 rounded-full bg-white/75 blur-md" style={{ transform: "translateZ(120px)" }} />
        </div>
      </div>
    </div>
  );
}
