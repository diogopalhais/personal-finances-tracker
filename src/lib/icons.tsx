import {
  Wallet,
  Landmark,
  Bitcoin,
  TrendingUp,
  PiggyBank,
  Users,
  CreditCard,
  Banknote,
  Coins,
  Briefcase,
  Home,
  ShoppingCart,
  Car,
  HeartPulse,
  Gamepad2,
  Repeat,
  ShoppingBag,
  GraduationCap,
  Zap,
  Shield,
  User,
  MoreHorizontal,
  Laptop,
  PlusCircle,
  Utensils,
  Plane,
  Dumbbell,
  Music,
  Film,
  Gift,
  Tag,
  type LucideIcon,
} from "lucide-react";

const iconMap: Record<string, LucideIcon> = {
  wallet: Wallet,
  landmark: Landmark,
  bitcoin: Bitcoin,
  "trending-up": TrendingUp,
  "piggy-bank": PiggyBank,
  users: Users,
  "credit-card": CreditCard,
  banknote: Banknote,
  coins: Coins,
  briefcase: Briefcase,
  home: Home,
  "shopping-cart": ShoppingCart,
  car: Car,
  "heart-pulse": HeartPulse,
  "gamepad-2": Gamepad2,
  repeat: Repeat,
  "shopping-bag": ShoppingBag,
  "graduation-cap": GraduationCap,
  zap: Zap,
  shield: Shield,
  user: User,
  "more-horizontal": MoreHorizontal,
  laptop: Laptop,
  "plus-circle": PlusCircle,
  utensils: Utensils,
  plane: Plane,
  dumbbell: Dumbbell,
  music: Music,
  film: Film,
  gift: Gift,
  tag: Tag,
};

export function DynamicIcon({
  name,
  className,
}: {
  name: string;
  className?: string;
}) {
  const Icon = iconMap[name] ?? Wallet;
  return <Icon className={className} />;
}

export { iconMap };
