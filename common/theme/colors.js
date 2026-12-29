// Paletas centralizadas de colores para temas claro y oscuro de AnteriorityUI.
// Regla del proyecto: NO escribir literales hex en el `constants.js` de cada
// componente — todo componente o modal nuevo o modificado debe tomar sus colores
// base desde este archivo (`LIGHT_COLORS`, `DARK_COLORS`, `THEME_MODES`,
// `getThemeColors`). Si hace falta un color que todavía no existe, agregarlo acá
// en ambas paletas (sin refactorizar masivamente los componentes previos ya
// estabilizados).

export const THEME_MODES = {
  LIGHT: 'light',
  DARK: 'dark',
};

export const LIGHT_COLORS = {
  // Superficies
  bg: '#ffffff',
  surface: '#ffffff',
  surfaceSubtle: '#f8fafc',
  surfaceMuted: '#f1f5f9',
  surfaceElevated: '#ffffff',
  surfaceHover: '#f1f5f9',
  overlay: 'rgba(15, 23, 42, 0.45)',

  // Bordes y divisores
  border: '#e2e8f0',
  borderStrong: '#cbd5e1',
  divider: '#e2e8f0',

  // Textos
  text: '#0f172a',
  textSecondary: '#334155',
  textMuted: '#64748b',
  textInverse: '#ffffff',

  // Acento principal
  accent: '#2563eb',
  accentHover: '#1d4ed8',
  accentSoft: '#eff6ff',
  accentBorder: '#bfdbfe',
  accentText: '#1d4ed8',

  // Semánticos
  success: '#15803d',
  successBg: '#f0fdf4',
  successBorder: '#bbf7d0',
  warning: '#b45309',
  warningBg: '#fffbeb',
  warningBorder: '#fde68a',
  danger: '#dc2626',
  dangerBg: '#fef2f2',
  dangerBorder: '#fecaca',
  info: '#0369a1',
  infoBg: '#f0f9ff',
  infoBorder: '#bae6fd',

  // Indicadores / marcadores
  star: '#eab308',
  important: '#64748b',

  // Controles
  inputBg: '#ffffff',
  inputBorder: '#cbd5e1',
  inputText: '#0f172a',
  inputPlaceholder: '#94a3b8',
  chipBg: '#f1f5f9',
  chipText: '#475569',
  chipBorder: '#e2e8f0',
  buttonSecondaryBg: '#ffffff',
  buttonSecondaryText: '#1e293b',
  buttonSecondaryBorder: '#cbd5e1',
  buttonSecondaryHoverBg: '#f8fafc',

  // Código / JSON
  codeBg: '#f8fafc',
  codeText: '#1e293b',
  codeLineNumber: '#94a3b8',
  syntaxKey: '#0369a1',
  syntaxString: '#15803d',
  syntaxNumber: '#b45309',
  syntaxBoolean: '#7e22ce',
  syntaxNull: '#be123c',
  syntaxPunct: '#64748b',

  // Sombras
  shadowModal: '0 24px 48px rgba(15, 23, 42, 0.18)',
  shadowPopover: '0 10px 25px -5px rgba(15, 23, 42, 0.1), 0 4px 10px -4px rgba(15, 23, 42, 0.05)',
  shadowCard: '0 1px 3px rgba(15, 23, 42, 0.08)',
};

export const DARK_COLORS = {
  // Superficies
  bg: '#0b1120',
  surface: '#0f172a',
  surfaceSubtle: '#111827',
  surfaceMuted: '#1e293b',
  surfaceElevated: '#131b2e',
  surfaceHover: '#1e293b',
  overlay: 'rgba(2, 6, 23, 0.65)',

  // Bordes y divisores
  border: '#1e293b',
  borderStrong: '#334155',
  divider: '#1e293b',

  // Textos
  text: '#f8fafc',
  textSecondary: '#cbd5e1',
  textMuted: '#94a3b8',
  textInverse: '#0f172a',

  // Acento principal
  accent: '#3b82f6',
  accentHover: '#2563eb',
  accentSoft: 'rgba(59, 130, 246, 0.16)',
  accentBorder: 'rgba(96, 165, 250, 0.4)',
  accentText: '#93c5fd',

  // Semánticos
  success: '#86efac',
  successBg: '#14532d',
  successBorder: '#166534',
  warning: '#fbbf24',
  warningBg: 'rgba(245, 158, 11, 0.16)',
  warningBorder: 'rgba(245, 158, 11, 0.4)',
  danger: '#f87171',
  dangerBg: 'rgba(239, 68, 68, 0.16)',
  dangerBorder: 'rgba(239, 68, 68, 0.4)',
  info: '#7dd3fc',
  infoBg: 'rgba(56, 189, 248, 0.16)',
  infoBorder: 'rgba(56, 189, 248, 0.4)',

  // Indicadores / marcadores
  star: '#facc15',
  important: '#94a3b8',

  // Controles
  inputBg: '#111827',
  inputBorder: '#334155',
  inputText: '#f8fafc',
  inputPlaceholder: '#64748b',
  chipBg: '#1e293b',
  chipText: '#cbd5e1',
  chipBorder: '#334155',
  buttonSecondaryBg: '#111827',
  buttonSecondaryText: '#e2e8f0',
  buttonSecondaryBorder: '#334155',
  buttonSecondaryHoverBg: '#1e293b',

  // Código / JSON
  codeBg: '#0b1120',
  codeText: '#e2e8f0',
  codeLineNumber: '#475569',
  syntaxKey: '#7dd3fc',
  syntaxString: '#86efac',
  syntaxNumber: '#fbbf24',
  syntaxBoolean: '#c084fc',
  syntaxNull: '#f87171',
  syntaxPunct: '#94a3b8',

  // Sombras
  shadowModal: '0 24px 48px rgba(2, 6, 23, 0.55)',
  shadowPopover: '0 14px 32px rgba(2, 6, 23, 0.55)',
  shadowCard: '0 1px 3px rgba(2, 6, 23, 0.35)',
};

export const THEME_COLORS = {
  [THEME_MODES.LIGHT]: LIGHT_COLORS,
  [THEME_MODES.DARK]: DARK_COLORS,
};

export function getThemeColors(mode = THEME_MODES.LIGHT) {
  return mode === THEME_MODES.DARK ? DARK_COLORS : LIGHT_COLORS;
}

export default THEME_COLORS;
