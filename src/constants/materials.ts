import { Material } from '@/types';

export const MATERIALS: Material[] = [
  {
    id: 'straw',
    name: '짚',
    cost: 10,
    buildTime: 5,
    resistance: 2,
    destroyRate: 90,
  },
  {
    id: 'wood',
    name: '나무',
    cost: 50,
    buildTime: 15,
    resistance: 6,
    destroyRate: 40,
  },
  {
    id: 'brick',
    name: '벽돌',
    cost: 100,
    buildTime: 45,
    resistance: 10,
    destroyRate: 5,
  },
];

export const MATERIAL_COLORS: Record<string, string> = {
  straw: '#F4D03F',
  wood: '#8B4513',
  brick: '#C0392B',
};
