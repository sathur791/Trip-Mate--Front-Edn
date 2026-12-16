import { BedDouble, Car, Compass, ShoppingBag, Tag, Utensils } from 'lucide-react';

export const CATEGORY_META = {
  Accommodation: {
    icon: BedDouble,
    color: '#123B5D',
    textColor: '#123B5D',
    bg: '#EAF4FA',
  },
  Food: {
    icon: Utensils,
    color: '#0F9D91',
    textColor: '#0B8278',
    bg: '#E6F6F4',
  },
  Transportation: {
    icon: Car,
    color: '#F4A261',
    textColor: '#9A4D10',
    bg: '#FEF3E7',
  },
  Activities: {
    icon: Compass,
    color: '#3B82F6',
    textColor: '#1D4ED8',
    bg: '#EFF6FF',
  },
  Shopping: {
    icon: ShoppingBag,
    color: '#8B5CF6',
    textColor: '#6D28D9',
    bg: '#F5F3FF',
  },
  Others: {
    icon: Tag,
    color: '#64748B',
    textColor: '#475569',
    bg: '#F1F5F9',
  },
};

export const CATEGORIES = Object.keys(CATEGORY_META);

export function getCategoryMeta(name) {
  return CATEGORY_META[name] || CATEGORY_META.Others;
}
