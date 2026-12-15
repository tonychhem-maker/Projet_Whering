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
  color?: string;
  season?: string;
  pattern?: string;
  material?: string;
  brand?: string;
  price?: number;
  purchaseDate?: string;
  wearCount?: number;
  lastWorn?: string;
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
  { id: 'i1', name: 'Bottines de randonnée', category: 'Chaussures', image: 'wardrobe-hiking-boots', hidden: true, color: 'Brown', season: 'Autumn/Winter', pattern: 'Solid', material: 'Leather', brand: 'Decathlon', price: 79, purchaseDate: '2025-11-12', wearCount: 6, lastWorn: '2026-12-08' },
  { id: 'i2', name: 'Robe rouge à fleurs', category: 'Robes', image: 'wardrobe-red-floral-dress', hidden: true, color: 'Red', season: 'Summer', pattern: 'Floral', material: 'Cotton', brand: 'Zara', price: 45.99, purchaseDate: '2026-05-20', wearCount: 0 },
  { id: 'i3', name: 'Hoodie gris', category: 'Hauts', image: 'wardrobe-grey-hoodie', hidden: true, color: 'Grey', season: 'Autumn/Winter', pattern: 'Solid', material: 'Cotton fleece', brand: 'H&M', price: 35, purchaseDate: '2025-10-02', wearCount: 12, lastWorn: '2026-12-12' },
  { id: 'i4', name: 'Robe bordeaux à pois', category: 'Robes', image: 'wardrobe-burgundy-dress', hidden: true, color: 'Burgundy', season: 'Autumn/Winter', pattern: 'Polka dots', material: 'Viscose', brand: '& Other Stories', price: 89, purchaseDate: '2026-11-20', wearCount: 0 },
  { id: 'i5', name: 'T-shirt blanc graphique', category: 'Hauts', image: 'wardrobe-white-graphic-tee', color: 'White', season: 'Summer', pattern: 'Graphic', material: 'Cotton', brand: 'Whering', price: 25, purchaseDate: '2026-06-01', wearCount: 8, lastWorn: '2026-09-10' },
  { id: 'i6', name: 'Sac bandoulière en cuir', category: 'Sacs', image: 'wishlist-leather-bag', favorite: true, color: 'Black', season: 'All seasons', pattern: 'Solid', material: 'Leather', brand: 'Mango', price: 59.9, purchaseDate: '2025-03-18', wearCount: 15, lastWorn: '2026-12-10' },
  { id: 'i7', name: 'Pantalon cargo', category: 'Bas', image: 'wardrobe-cargo-pants', color: 'Khaki', season: 'All seasons', pattern: 'Solid', material: 'Cotton twill', brand: 'Bershka', price: 39.99, purchaseDate: '2026-02-11', wearCount: 9, lastWorn: '2026-12-09' },
  { id: 'i8', name: 'Sneakers beige', category: 'Chaussures', image: 'wardrobe-beige-sneakers', favorite: true, color: 'Beige', season: 'All seasons', pattern: 'Solid', material: 'Suede', brand: 'Veja', price: 120, purchaseDate: '2025-04-22', wearCount: 20, lastWorn: '2026-12-14' },
  { id: 'i9', name: 'Débardeur beige', category: 'Hauts', image: 'wardrobe-beige-tank', favorite: true, color: 'Beige', season: 'Summer', pattern: 'Solid', material: 'Ribbed jersey', brand: 'COS', price: 29, purchaseDate: '2026-04-30', wearCount: 5, lastWorn: '2026-08-20' },
  { id: 'i10', name: 'Jean noir', category: 'Bas', image: 'wardrobe-black-jeans', color: 'Black', season: 'All seasons', pattern: 'Solid', material: 'Denim', brand: "Levi's", price: 95, purchaseDate: '2024-09-05', wearCount: 18, lastWorn: '2026-12-11' },
  { id: 'i11', name: 'Hoodie gris zippé', category: 'Hauts', image: 'wardrobe-grey-zip-hoodie', color: 'Grey', season: 'Autumn/Winter', pattern: 'Solid', material: 'Cotton blend', brand: 'Nike', price: 65, purchaseDate: '2025-12-01', wearCount: 7, lastWorn: '2026-11-19' },
  { id: 'i12', name: 'Robe noire en velours', category: 'Robes', image: 'wardrobe-black-velvet-dress', color: 'Black', season: 'Autumn/Winter', pattern: 'Solid', material: 'Velvet', brand: 'Maje', price: 159, purchaseDate: '2024-12-12', wearCount: 2, lastWorn: '2026-12-02' },
  { id: 'i13', name: 'Sneakers crème', category: 'Chaussures', image: 'wardrobe-cream-sneakers', color: 'Cream', season: 'Spring/Summer', pattern: 'Solid', material: 'Leather', brand: 'Adidas', price: 85, purchaseDate: '2026-11-28', wearCount: 11, lastWorn: '2026-12-13' },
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
