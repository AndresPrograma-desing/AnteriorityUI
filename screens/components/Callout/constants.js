import {
  Info,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  MessageCircle,
} from 'lucide-react';
import { THEME_MODES } from '../../../common/theme/colors';

export const CALLOUT_VARIANTS = {
  INFO: 'info',
  WARNING: 'warning',
  DANGER: 'danger',
  SUCCESS: 'success',
  NEUTRAL: 'neutral',
};

export const CALLOUT_THEMES = THEME_MODES;

export const DEFAULT_VARIANT = CALLOUT_VARIANTS.INFO;
export const DEFAULT_CALLOUT_THEME = THEME_MODES.LIGHT;
export const DEFAULT_CLOSE_LABEL = 'Cerrar aviso';
export const DEFAULT_CLOSE_TEXT_BUTTON = 'Quitar';
export const DEFAULT_ICON_SIZE = 15;

export const VARIANT_ICONS = {
  info: Info,
  warning: AlertTriangle,
  danger: AlertCircle,
  success: CheckCircle,
  neutral: MessageCircle,
};

// Mantenido por retrocompatibilidad si algún consumidor lo importa directamente.
export const VARIANT_PALETTE = {
  info: {
    bgColor: '#f0f9ff',
    borderColor: '#bae6fd',
    textColor: '#0369a1',
    iconColor: '#0369a1',
    icon: Info,
  },
  warning: {
    bgColor: '#fffbeb',
    borderColor: '#fde68a',
    textColor: '#b45309',
    iconColor: '#b45309',
    icon: AlertTriangle,
  },
  danger: {
    bgColor: '#fef2f2',
    borderColor: '#fecaca',
    textColor: '#dc2626',
    iconColor: '#dc2626',
    icon: AlertCircle,
  },
  success: {
    bgColor: '#f0fdf4',
    borderColor: '#bbf7d0',
    textColor: '#15803d',
    iconColor: '#15803d',
    icon: CheckCircle,
  },
  neutral: {
    bgColor: '#f8fafc',
    borderColor: '#e2e8f0',
    textColor: '#334155',
    iconColor: '#334155',
    icon: MessageCircle,
  },
};

export const MARKDOWN_SYNTAX_PATTERN =
  /(^|\n)\s*(#{1,6}\s|[-*+]\s|\d+\.\s|>\s|```)|(\*\*|__|~~|`)[^\n]+(\2)|\[[^\]]+\]\([^)]+\)/;
