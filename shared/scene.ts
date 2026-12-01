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

export function getVisualizerRoomGeometry(roomTemplate: string) {
  const geometries = {
    bathroom: { id: "bathroom", label: "Kamar mandi", signature: ["bathtub", "shower-glass", "vanity", "toilet", "mirror"] },
    kitchen: { id: "kitchen", label: "Dapur", signature: ["cabinet-run", "wall-cabinets", "sink", "island", "cooktop"] },
    "living-room": { id: "living-room", label: "Ruang keluarga", signature: ["sofa", "coffee-table", "tv-buffet", "bookshelf", "rug"] },
    terrace: { id: "terrace", label: "Teras", signature: ["chair-left", "chair-right", "center-table", "planter"] },
  } as const;
  return geometries[roomTemplate as keyof typeof geometries] ?? geometries["living-room"];
}

export function clampVisualizerZoom(value: number) {
  return Math.min(1.35, Math.max(0.78, value));
}

export function getVisualizerOrbitPosition(camera: { yaw: number; pitch: number; zoom: number }, target = { x: 0, y: 1.5, z: 0 }, distanceBase = 11) {
  const distance = distanceBase / Math.max(camera.zoom, 0.55);
  const yaw = camera.yaw * Math.PI / 180;
  const pitch = Math.max(-5, Math.min(55, camera.pitch)) * Math.PI / 180;
  return {
    x: target.x + Math.sin(yaw) * Math.cos(pitch) * distance,
    y: target.y + Math.sin(pitch) * distance,
    z: target.z + Math.cos(yaw) * Math.cos(pitch) * distance,
  };
}

export function applyVisualizerWallColor<T extends { wall: string }>(visualizer: T, color: string) {
  return { ...visualizer, wall: color };
}

export function clampFurniturePosition(value: number, min = 4, max = 96) {
  return Math.min(max, Math.max(min, value));
}
