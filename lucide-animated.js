// Re-exporta los íconos animados de lucide-animated (MIT License, ver
// screens/components/AnimatedIcons/NOTICE) para que un consumidor de anteriority-ui
// no necesite instalar `motion` ni ejecutar `shadcn add @lucide-animated/...`:
// `import { ArchiveIcon } from 'anteriority-ui/lucide-animated'`.
// Con `sideEffects: ["*.css"]` el bundler solo empaqueta los íconos usados.
export * from './screens/components/AnimatedIcons/index';
