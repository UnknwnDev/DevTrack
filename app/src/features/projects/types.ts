export const PROJECT_ACCENT_PALETTE = [
  "#a78bfa", // violet
  "#38bdf8", // sky
  "#fbbf24", // amber
  "#34d399", // emerald
  "#f472b6", // pink
  "#fb7185", // rose
  "#60a5fa", // blue
  "#c084fc", // purple
  "#2dd4bf", // teal
  "#f97316", // orange
] as const;

export function getProjectColor(
  projectId: string | number | null | undefined,
  fallbackColor = "#38bdf8",
): string {
  if (projectId == null) return fallbackColor;
  const normalized = String(projectId).trim().toLowerCase();
  if (!normalized) return fallbackColor;

  let hash = 2166136261;
  for (let i = 0; i < normalized.length; i++) {
    hash ^= normalized.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }

  const index = (hash >>> 0) % PROJECT_ACCENT_PALETTE.length;
  return PROJECT_ACCENT_PALETTE[index];
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(86, 217, 255, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
export interface ProjectRecord {
  id: number | string;
  user_id?: number | string;
  name: string;
  desc?: string | null;
}

export interface ProjectPayload {
  name: string;
  description: string;
}

export interface ProjectsListResponse {
  message: string;
  projects: ProjectRecord[];
}

export interface ProjectMutationResponse {
  message: string;
  id: number | string;
}
