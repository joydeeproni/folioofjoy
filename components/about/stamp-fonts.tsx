import type { StampFont } from '@/lib/guestbook/greetings';

// The stored "pixel" and "sans" keys predate Type of Joy. Preserve them so
// older stamps still render. Use native script fonts for unsupported glyphs.
// Tracking stays at zero for scripts that require joined letterforms.
export const STAMP_DISPLAY = "'Type of Joy Display', system-ui, sans-serif";
export const STAMP_MONO = "'Type of Joy Mono', monospace";

export const SCRIPT_FONTS: Record<StampFont, { family: string; tracking: number; scale: number; rtl?: boolean }> = {
  pixel: { family: STAMP_DISPLAY, tracking: 1.1, scale: 1 },
  sans: { family: "'Type of Joy Text', system-ui, sans-serif", tracking: 1, scale: 0.95 },
  devanagari: {
    family: "'Noto Sans Devanagari', 'Devanagari Sangam MN', 'Nirmala UI', 'Mangal', sans-serif",
    tracking: 0,
    scale: 1.22,
  },
  bengali: {
    family: "'Noto Sans Bengali', 'Bangla Sangam MN', 'Nirmala UI', 'Vrinda', sans-serif",
    tracking: 0,
    scale: 1.22,
  },
  sinhala: {
    family: "'Noto Sans Sinhala', 'Sinhala Sangam MN', 'Iskoola Pota', sans-serif",
    tracking: 0,
    scale: 1.12,
  },
  japanese: {
    family:
      "'Noto Sans JP', 'Hiragino Sans', 'Hiragino Kaku Gothic ProN', 'Yu Gothic', Meiryo, sans-serif",
    tracking: 0.4,
    scale: 1.05,
  },
  han: {
    family: "'Noto Sans SC', 'PingFang SC', 'Hiragino Sans GB', 'Microsoft YaHei', sans-serif",
    tracking: 0.6,
    scale: 1.1,
  },
  hangul: {
    family: "'Noto Sans KR', 'Apple SD Gothic Neo', 'Malgun Gothic', sans-serif",
    tracking: 0.3,
    scale: 1.02,
  },
  thai: {
    family: "'Noto Sans Thai', Thonburi, 'Leelawadee UI', sans-serif",
    tracking: 0,
    scale: 1.2,
  },
  hebrew: {
    family: "'Noto Sans Hebrew', 'Arial Hebrew', David, sans-serif",
    tracking: 0.5,
    scale: 1.18,
    rtl: true,
  },
  arabic: {
    family: "'Noto Sans Arabic', 'Geeza Pro', 'Segoe UI', Tahoma, sans-serif",
    tracking: 0,
    scale: 1.18,
    rtl: true,
  },
  greek: {
    family: "'Noto Sans', 'Helvetica Neue', Arial, sans-serif",
    tracking: 0.9,
    scale: 1.0,
  },
};

