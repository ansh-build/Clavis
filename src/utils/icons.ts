import type { LucideIcon } from 'lucide-react';
import {
  BarChart,
  BookOpen,
  Brain,
  Briefcase,
  Building2,
  CandlestickChart,
  Code,
  Compass,
  Cpu,
  DollarSign,
  Flame,
  Globe,
  Heart,
  HelpCircle,
  Layers,
  Mail,
  Megaphone,
  Mic,
  Monitor,
  PenTool,
  Rocket,
  Shield,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Star,
  Target,
  TrendingUp,
  UserPlus,
  Users,
  Video,
  Zap,
} from 'lucide-react';

// Explicit tree-shakeable icon registry (avoids bundling all 1,500+ Lucide icons)
const ICON_REGISTRY: Record<string, LucideIcon> = {
  'bar-chart': BarChart,
  'book-open': BookOpen,
  brain: Brain,
  briefcase: Briefcase,
  'building-2': Building2,
  'candlestick-chart': CandlestickChart,
  code: Code,
  compass: Compass,
  cpu: Cpu,
  'dollar-sign': DollarSign,
  flame: Flame,
  globe: Globe,
  heart: Heart,
  layers: Layers,
  mail: Mail,
  megaphone: Megaphone,
  mic: Mic,
  monitor: Monitor,
  'pen-tool': PenTool,
  rocket: Rocket,
  shield: Shield,
  'shield-check': ShieldCheck,
  'shopping-bag': ShoppingBag,
  smartphone: Smartphone,
  star: Star,
  target: Target,
  'trending-up': TrendingUp,
  'user-plus': UserPlus,
  users: Users,
  video: Video,
  zap: Zap,
};

/**
 * Resolve a kebab-case icon name to its Lucide component.
 * Falls back to HelpCircle if the icon name is not registered.
 */
export function resolveLucideIcon(kebabName: string): LucideIcon {
  return ICON_REGISTRY[kebabName] || HelpCircle;
}
