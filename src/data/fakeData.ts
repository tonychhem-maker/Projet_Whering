import type { ComponentProps } from 'react';
import type MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import type { AppImageKey } from '../components/PhotoVisual';

export type ClothingIconName = ComponentProps<typeof MaterialCommunityIcons>['name'];

export type FakeItem = {
  id: string;
  name: string;
  category: string;
  image: AppImageKey;
  hidden?: boolean;
  favorite?: boolean;
  /** Set when the item was imported from a community post. */
  source?: string;
};

export const CATEGORIES = ['Tout', 'Accessoires', 'Sacs', 'Bas', 'Chaussures', 'Hauts', 'Robes'] as const;

export const CATEGORY_ICONS: Record<string, ClothingIconName> = {
  Tout: 'hanger',
  Accessoires: 'sunglasses',
  Sacs: 'bag-personal-outline',
  Bas: 'hanger',
  Chaussures: 'shoe-sneaker',
  Hauts: 'tshirt-crew-outline',
  Robes: 'hanger',
};

export const FAKE_ITEMS: FakeItem[] = [
  { id: 'i1', name: 'Bottines de randonnée', category: 'Chaussures', image: 'wardrobe-hiking-boots', hidden: true },
  { id: 'i2', name: 'Robe rouge à fleurs', category: 'Robes', image: 'wardrobe-red-floral-dress', hidden: true },
  { id: 'i3', name: 'Hoodie gris', category: 'Hauts', image: 'wardrobe-grey-hoodie', hidden: true },
  { id: 'i4', name: 'Robe bordeaux à pois', category: 'Robes', image: 'wardrobe-burgundy-dress', hidden: true },
  { id: 'i5', name: 'T-shirt blanc graphique', category: 'Hauts', image: 'wardrobe-white-graphic-tee' },
  { id: 'i6', name: 'Sac bandoulière en cuir', category: 'Sacs', image: 'wishlist-leather-bag', favorite: true },
  { id: 'i7', name: 'Pantalon cargo', category: 'Bas', image: 'wardrobe-cargo-pants' },
  { id: 'i8', name: 'Sneakers beige', category: 'Chaussures', image: 'wardrobe-beige-sneakers', favorite: true },
  { id: 'i9', name: 'Débardeur beige', category: 'Hauts', image: 'wardrobe-beige-tank', favorite: true },
  { id: 'i10', name: 'Jean noir', category: 'Bas', image: 'wardrobe-black-jeans' },
  { id: 'i11', name: 'Hoodie gris zippé', category: 'Hauts', image: 'wardrobe-grey-zip-hoodie' },
  { id: 'i12', name: 'Robe noire en velours', category: 'Robes', image: 'wardrobe-black-velvet-dress' },
  { id: 'i13', name: 'Sneakers crème', category: 'Chaussures', image: 'wardrobe-cream-sneakers' },
];

export type Thought = {
  id: string;
  headline: string;
  date: string;
  readTime: string;
  excerpt: string;
  author: string;
  image: AppImageKey;
};

export const THOUGHTS: Thought[] = [
  {
    id: 't1',
    headline: 'WHAT ARE YOU WHERING AT LONDON FASHION WEEK?',
    date: '23 SEPTEMBRE 2026',
    readTime: '1 MIN',
    excerpt: 'Photographer Cameron Hendry captures standout looks from the streets of London fashion week',
    author: 'Cameron Hendry',
    image: 'thoughts-london-fashion',
  },
  {
    id: 't2',
    headline: 'STREET STYLE À COPENHAGEN',
    date: '18 SEPTEMBRE 2026',
    readTime: '2 MIN',
    excerpt: 'Les silhouettes scandinaves qui ont marqué la fashion week — manteaux longs, couleurs franches.',
    author: 'Mia Lindqvist',
    image: 'editorial-copenhagen-architecture',
  },
  {
    id: 't3',
    headline: 'ZOEY’S SLEEVELESS EDIT',
    date: '12 SEPTEMBRE 2026',
    readTime: '1 MIN',
    excerpt: 'Retour sur les looks sans manches les plus photographiés de la saison, du studio à la rue.',
    author: 'Zoey Marchand',
    image: 'style-moodboard-collage',
  },
];

export const THOUGHT_ARTICLE_BODY = [
  'Entre les taxis noirs de Soho et les escaliers de Somerset House, la London Fashion Week a encore une fois transformé la rue en podium. Notre photographe Cameron Hendry a passé quatre jours à traquer les silhouettes qui ont vraiment fait tourner les têtes.',
  'Côté tendances, trois mouvements se détachent : les superpositions de matières (dentelle sur denim, maille sur cuir), les jupes courtes portées avec des chaussettes montantes imprimées, et un retour assumé des accessoires seventies — gros sacs structurés, lunettes fines, bijoux XXL.',
  'Ce qui frappe surtout, c’est la liberté : les looks les plus photographiés mélangent les époques sans complexe. Une robe à fleurs des années 90 avec des Dr. Martens, un tailleur oversize croisé avec des sneakers de running, des imprimés graphiques portés en total look.',
  'Notre sélection complète — des robes en dentelle aux assemblages les plus improbables — est à retrouver dans le lookbook de la saison. Et vous, vous portez quoi cette année ?',
];

export const OCCASIONS = [
  'Décontracté',
  'Courses quotidiennes',
  'Rencontre',
  'Rendez-vous',
  'Télétravail',
  'Cinéma',
  'Soirée maison',
  'Soirée dehors',
  'Travail',
];
