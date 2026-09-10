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
