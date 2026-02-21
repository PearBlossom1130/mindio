export const NODE_COLORS = [
  '#6366f1',
  '#8b5cf6',
  '#ec4899',
  '#ef4444',
  '#f97316',
  '#eab308',
  '#22c55e',
  '#14b8a6',
  '#06b6d4',
  '#3b82f6',
];

export const DEFAULT_ROOT_COLOR = '#6366f1';

export const LAYOUT = {
  NODE_WIDTH: 180,
  NODE_HEIGHT: 44,
  H_GAP: 80,
  V_GAP: 20,
};

export const STORAGE_KEY = 'mindio-data';
export const DARK_MODE_KEY = 'mindio-dark-mode';

export function getContrastColor(hex: string): string {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const brightness = (r * 299 + g * 587 + b * 114) / 1000;
  return brightness > 128 ? '#1f2937' : '#ffffff';
}
