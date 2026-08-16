import * as Icons from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

/**
 * Resolve a kebab-case icon name (e.g. "brain-circuit") to its 
 * PascalCase Lucide component (e.g. BrainCircuit).
 * Falls back to HelpCircle if the icon name is not found.
 */
export function resolveLucideIcon(kebabName: string): LucideIcon {
  const pascalName = kebabName
    .split('-')
    .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
    .join('');

  return (Icons as unknown as Record<string, LucideIcon>)[pascalName] || Icons.HelpCircle;
}
