export type SceneSurface = "back-wall" | "left-wall" | "right-wall" | "ceiling" | "floor";

export function getVisualizerSceneProfile(projectType: "indoor" | "outdoor", roomTemplate: string) {
  const surfaces: SceneSurface[] = ["back-wall", "left-wall", "right-wall", "ceiling", "floor"];
  return {
    projectType,
    roomTemplate,
    surfaces,
    hasPerspective: true,
    hasDepthShadow: true,
    depthLayers: { backWall: -170, floor: 195, ceiling: -195, leftWall: -325, rightWall: 325 },
    openings: projectType === "outdoor" ? ["facade-window", "entry"] : ["window", "door"],
  } as const;
}

export function clampVisualizerZoom(value: number) {
  return Math.min(1.35, Math.max(0.78, value));
}

export function applyVisualizerWallColor<T extends { wall: string }>(visualizer: T, color: string) {
  return { ...visualizer, wall: color };
}

export function clampFurniturePosition(value: number, min = 4, max = 96) {
  return Math.min(max, Math.max(min, value));
}
