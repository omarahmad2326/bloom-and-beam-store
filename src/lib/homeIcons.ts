import {
  Award, BadgeCheck, CheckCircle, Clock, DollarSign, FileCheck, Headphones, HeartPulse, MapPin, Phone, Shield, Star, Truck, Users, Wrench,
  type LucideIcon,
} from 'lucide-react';

/** Icons admins can pick for the home page (hero badges, "Why Choose" cards). Keys are stored in site_settings. */
export const HOME_ICONS: Record<string, { label: string; icon: LucideIcon }> = {
  Shield: { label: 'Shield', icon: Shield },
  CheckCircle: { label: 'Check mark', icon: CheckCircle },
  BadgeCheck: { label: 'Verified badge', icon: BadgeCheck },
  Award: { label: 'Award', icon: Award },
  Star: { label: 'Star', icon: Star },
  Truck: { label: 'Truck', icon: Truck },
  MapPin: { label: 'Map pin', icon: MapPin },
  Clock: { label: 'Clock', icon: Clock },
  Headphones: { label: 'Headphones', icon: Headphones },
  Phone: { label: 'Phone', icon: Phone },
  Wrench: { label: 'Wrench', icon: Wrench },
  FileCheck: { label: 'Document', icon: FileCheck },
  DollarSign: { label: 'Dollar sign', icon: DollarSign },
  HeartPulse: { label: 'Heart', icon: HeartPulse },
  Users: { label: 'People', icon: Users },
};

export const homeIcon = (name: string): LucideIcon => HOME_ICONS[name]?.icon ?? Shield;
