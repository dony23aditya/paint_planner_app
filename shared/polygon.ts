export type PolygonPoint = { x: number; y: number };

export function clampPolygonPoint(point: PolygonPoint): PolygonPoint {
  return { x: Math.min(1, Math.max(0, point.x)), y: Math.min(1, Math.max(0, point.y)) };
}

export function addPolygonPoint(points: PolygonPoint[], point: PolygonPoint, limit = 12) {
  return points.length >= limit ? points : [...points, clampPolygonPoint(point)];
}

export function movePolygonPoint(points: PolygonPoint[], index: number, point: PolygonPoint) {
  return points.map((current, pointIndex) => pointIndex === index ? clampPolygonPoint(point) : current);
}

export function removePolygonPoint(points: PolygonPoint[], index: number) {
  return points.filter((_, pointIndex) => pointIndex !== index);
}

export function resetPolygonToAi(points: PolygonPoint[]) {
  return points.map(point => ({ ...point }));
}
