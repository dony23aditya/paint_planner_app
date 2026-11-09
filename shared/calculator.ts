export const CALCULATOR_FORM_LABEL = "Hitung Spesifikasi";
export const CALCULATOR_FORM_OPTIONS = [CALCULATOR_FORM_LABEL] as const;

export type RoomPreset = {
  id: string;
  label: string;
  description: string;
  length: number;
  width: number;
  height: number;
};

export const ROOM_PRESETS: RoomPreset[] = [
  { id: "kamar-tidur", label: "Kamar tidur", description: "3 × 3 × 3 m", length: 3, width: 3, height: 3 },
  { id: "ruang-keluarga", label: "Ruang keluarga", description: "6 × 4 × 3 m", length: 6, width: 4, height: 3 },
  { id: "ruang-tamu", label: "Ruang tamu", description: "4 × 4 × 3 m", length: 4, width: 4, height: 3 },
  { id: "ruang-besar", label: "Ruang besar", description: "8 × 6 × 3,5 m", length: 8, width: 6, height: 3.5 },
  { id: "dapur", label: "Dapur", description: "3 × 3 × 2,8 m", length: 3, width: 3, height: 2.8 },
  { id: "kamar-mandi", label: "Kamar mandi", description: "2 × 2 × 2,8 m", length: 2, width: 2, height: 2.8 },
  { id: "garasi", label: "Garasi", description: "6 × 3 × 2,8 m", length: 6, width: 3, height: 2.8 },
];
