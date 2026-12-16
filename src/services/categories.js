import { BedDouble, Car, Compass, ShoppingBag, Tag, Utensils } from 'lucide-react';

export const CATEGORY_META = {
  Accommodation: {
    icon: BedDouble,
    color: '#263D30',
    textColor: '#263D30',
    bg: '#E7DDCD',
  },
  Food: {
    icon: Utensils,
    color: '#71836B',
    textColor: '#354C3A',
    bg: '#E8EFE6',
  },
  Transportation: {
    icon: Car,
    color: '#B67C51',
    textColor: '#7C4D2B',
    bg: '#F4EAE0',
  },
  Activities: {
    icon: Compass,
    color: '#354C3A',
    textColor: '#263D30',
    bg: '#E5ECE6',
  },
  Shopping: {
    icon: ShoppingBag,
    color: '#8D6E53',
    textColor: '#5C4532',
    bg: '#EFE6DA',
  },
  Others: {
    icon: Tag,
    color: '#77776F',
    textColor: '#4A4A44',
    bg: '#EBE7DE',
  },
};

export const CATEGORIES = Object.keys(CATEGORY_META);

export function getCategoryMeta(name) {
  return CATEGORY_META[name] || CATEGORY_META.Others;
}
