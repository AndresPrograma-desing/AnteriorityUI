import { useEffect } from 'react';

// Convierte un string combinado tipo "ctrl+shift+e" o "cmd+k" en el shape
// { key, ctrlOrMeta, shift, alt } que espera useKeyboardShortcut, para poder
// declarar un atajo desde una sola prop en vez de un objeto. "ctrl" y "cmd"/
// "meta" son equivalentes (ctrlOrMeta: true) para que el mismo atajo
// funcione en Windows/Linux (Ctrl) y Mac (Cmd) sin que el consumidor tenga
// que distinguir el sistema operativo.
// "space" es un alias legible para la barra espaciadora, cuyo event.key real es " " (un
// string vacío tras trim, que el parser normal de abajo descarta como si no hubiera key).
const KEY_ALIASES = {
  space: ' ',
};

const DISPLAY_KEY_LABELS = {
  space: 'Space',
  escape: 'Esc',
  enter: '↵',
  backspace: '⌫',
  delete: 'Del',
  arrowup: '↑',
  arrowdown: '↓',
  arrowleft: '←',
  arrowright: '→',
};

// Convierte un shortcut tipo "alt+a", "cmd+d", "ctrl+s" en etiqueta legible ("Alt+A", "Ctrl+D", "Ctrl+S")
// sin símbolos Unicode que se renderizan mal en Windows.
export function formatShortcut(shortcut) {
  if (!shortcut || typeof shortcut !== 'string') return '';
  const parts = shortcut.split('+').map((part) => part.trim()).filter(Boolean);
  if (parts.length === 0) return '';

  const lowerParts = parts.map((p) => p.toLowerCase());
  const modifierSet = new Set(['ctrl', 'cmd', 'meta', 'alt', 'shift']);
  const rawKey = parts.find((p) => !modifierSet.has(p.toLowerCase()));
  if (!rawKey) return shortcut;

  const isMac =
    typeof navigator !== 'undefined' && /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent || '');

  const hasCtrlOrMeta =
    lowerParts.includes('ctrl') || lowerParts.includes('cmd') || lowerParts.includes('meta');
  const hasAlt = lowerParts.includes('alt');
  const hasShift = lowerParts.includes('shift');

  const keyLabel =
    DISPLAY_KEY_LABELS[rawKey.toLowerCase()] ??
    (rawKey.length === 1 ? rawKey.toUpperCase() : rawKey[0].toUpperCase() + rawKey.slice(1));

  const tokens = [];
  if (hasCtrlOrMeta) tokens.push(isMac && (lowerParts.includes('cmd') || lowerParts.includes('meta')) ? 'Cmd' : 'Ctrl');
  if (hasAlt) tokens.push('Alt');
  if (hasShift) tokens.push('Shift');
  tokens.push(keyLabel);
  return tokens.join('+');
}

export function parseShortcut(shortcut) {
  if (!shortcut) return null;
  const parts = shortcut.toLowerCase().split('+').map((part) => part.trim()).filter(Boolean);
  const modifiers = new Set(['ctrl', 'cmd', 'meta']);
  const rawKey = parts.find((part) => !modifiers.has(part) && part !== 'shift' && part !== 'alt');
  const key = rawKey ? (KEY_ALIASES[rawKey] ?? rawKey) : null;
  if (!key) return null;

  return {
    key,
    ctrlOrMeta: parts.includes('ctrl') || parts.includes('cmd') || parts.includes('meta'),
    shift: parts.includes('shift'),
    alt: parts.includes('alt'),
  };
}

// Hook genérico para registrar un atajo de teclado global (ej. Ctrl/Cmd+K),
// sin acoplarlo a ningún componente en particular. Antes esta lógica vivía
// reimplementada a mano en cada componente que necesitaba un shortcut (ver
// TopBar/utils.js useCommandPaletteShortcut); ahora cualquier componente
// puede llamar a este hook directamente. Acepta la combinación como objeto
// ({ key, ctrlOrMeta, shift, alt }) o, más cómodo desde JSX, como string vía
// `shortcut` (ej. "ctrl+e"), parseado internamente con parseShortcut.
const useKeyboardShortcut = ({
  key,
  ctrlOrMeta = false,
  shift = false,
  alt = false,
  shortcut,
  enabled = true,
  onTrigger,
  preventDefault = true,
}) => {
  const parsed = shortcut ? parseShortcut(shortcut) : null;
  const resolvedKey = parsed ? parsed.key : key;
  const resolvedCtrlOrMeta = parsed ? parsed.ctrlOrMeta : ctrlOrMeta;
  const resolvedShift = parsed ? parsed.shift : shift;
  const resolvedAlt = parsed ? parsed.alt : alt;

  useEffect(() => {
    if (!enabled || !resolvedKey || !onTrigger) return undefined;

    const handleKeyDown = (event) => {
      if (event.key.toLowerCase() !== resolvedKey.toLowerCase()) return;
      if (resolvedCtrlOrMeta && !(event.ctrlKey || event.metaKey)) return;
      if (!resolvedCtrlOrMeta && (event.ctrlKey || event.metaKey)) return;
      if (resolvedShift !== event.shiftKey) return;
      if (resolvedAlt !== event.altKey) return;

      if (preventDefault) event.preventDefault();
      onTrigger(event);
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [resolvedKey, resolvedCtrlOrMeta, resolvedShift, resolvedAlt, enabled, onTrigger, preventDefault]);
};

export default useKeyboardShortcut;
