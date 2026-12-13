import styles from './index.module.css';

// Combina clases para el wrapper de cada ícono animado sin depender de Tailwind/clsx.
// Aplica `.icon` (inline-flex, line-height: 0, user-select: none) para que todos los
// íconos se alineen limpiamente dentro de botones, textos o toolbars.
export function cn(...inputs) {
  const parts = [styles.icon];
  for (const input of inputs) {
    if (typeof input === 'string' && input.trim()) {
      parts.push(input.trim());
    }
  }
  return parts.join(' ');
}
