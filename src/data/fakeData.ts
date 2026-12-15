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

export const CATEGORIES = ['All', 'Accessories', 'Bags', 'Bottoms', 'Shoes', 'Tops', 'Dresses'] as const;

export const CATEGORY_ICONS: Record<string, ClothingIconName> = {
  All: 'hanger',
  Accessories: 'sunglasses',
  Bags: 'bag-personal-outline',
  Bottoms: 'hanger',
  Shoes: 'shoe-sneaker',
  Tops: 'tshirt-crew-outline',
  Dresses: 'hanger',
};

export const FAKE_ITEMS: FakeItem[] = [
  { id: 'i1', name: 'Hiking boots', category: 'Shoes', image: 'wardrobe-hiking-boots', hidden: true, color: 'Brown', season: 'Autumn/Winter', pattern: 'Solid', material: 'Leather', brand: 'Decathlon', price: 79, purchaseDate: '2025-11-12', wearCount: 6, lastWorn: '2026-12-08' },
  { id: 'i2', name: 'Red floral dress', category: 'Dresses', image: 'wardrobe-red-floral-dress', hidden: true, color: 'Red', season: 'Summer', pattern: 'Floral', material: 'Cotton', brand: 'Zara', price: 45.99, purchaseDate: '2026-05-20', wearCount: 0 },
  { id: 'i3', name: 'Grey hoodie', category: 'Tops', image: 'wardrobe-grey-hoodie', hidden: true, color: 'Grey', season: 'Autumn/Winter', pattern: 'Solid', material: 'Cotton fleece', brand: 'H&M', price: 35, purchaseDate: '2025-10-02', wearCount: 12, lastWorn: '2026-12-12' },
  { id: 'i4', name: 'Burgundy polka dot dress', category: 'Dresses', image: 'wardrobe-burgundy-dress', hidden: true, color: 'Burgundy', season: 'Autumn/Winter', pattern: 'Polka dots', material: 'Viscose', brand: '& Other Stories', price: 89, purchaseDate: '2026-11-20', wearCount: 0 },
  { id: 'i5', name: 'White graphic T-shirt', category: 'Tops', image: 'wardrobe-white-graphic-tee', color: 'White', season: 'Summer', pattern: 'Graphic', material: 'Cotton', brand: 'Whering', price: 25, purchaseDate: '2026-06-01', wearCount: 8, lastWorn: '2026-09-10' },
  { id: 'i6', name: 'Leather crossbody bag', category: 'Bags', image: 'wishlist-leather-bag', favorite: true, color: 'Black', season: 'All seasons', pattern: 'Solid', material: 'Leather', brand: 'Mango', price: 59.9, purchaseDate: '2025-03-18', wearCount: 15, lastWorn: '2026-12-10' },
  { id: 'i7', name: 'Cargo pants', category: 'Bottoms', image: 'wardrobe-cargo-pants', color: 'Khaki', season: 'All seasons', pattern: 'Solid', material: 'Cotton twill', brand: 'Bershka', price: 39.99, purchaseDate: '2026-02-11', wearCount: 9, lastWorn: '2026-12-09' },
  { id: 'i8', name: 'Beige sneakers', category: 'Shoes', image: 'wardrobe-beige-sneakers', favorite: true, color: 'Beige', season: 'All seasons', pattern: 'Solid', material: 'Suede', brand: 'Veja', price: 120, purchaseDate: '2025-04-22', wearCount: 20, lastWorn: '2026-12-14' },
  { id: 'i9', name: 'Beige tank top', category: 'Tops', image: 'wardrobe-beige-tank', favorite: true, color: 'Beige', season: 'Summer', pattern: 'Solid', material: 'Ribbed jersey', brand: 'COS', price: 29, purchaseDate: '2026-04-30', wearCount: 5, lastWorn: '2026-08-20' },
  { id: 'i10', name: 'Black jeans', category: 'Bottoms', image: 'wardrobe-black-jeans', color: 'Black', season: 'All seasons', pattern: 'Solid', material: 'Denim', brand: "Levi's", price: 95, purchaseDate: '2024-09-05', wearCount: 18, lastWorn: '2026-12-11' },
  { id: 'i11', name: 'Grey zip-up hoodie', category: 'Tops', image: 'wardrobe-grey-zip-hoodie', color: 'Grey', season: 'Autumn/Winter', pattern: 'Solid', material: 'Cotton blend', brand: 'Nike', price: 65, purchaseDate: '2025-12-01', wearCount: 7, lastWorn: '2026-11-19' },
  { id: 'i12', name: 'Black velvet dress', category: 'Dresses', image: 'wardrobe-black-velvet-dress', color: 'Black', season: 'Autumn/Winter', pattern: 'Solid', material: 'Velvet', brand: 'Maje', price: 159, purchaseDate: '2024-12-12', wearCount: 2, lastWorn: '2026-12-02' },
  { id: 'i13', name: 'Cream sneakers', category: 'Shoes', image: 'wardrobe-cream-sneakers', color: 'Cream', season: 'Spring/Summer', pattern: 'Solid', material: 'Leather', brand: 'Adidas', price: 85, purchaseDate: '2026-11-28', wearCount: 11, lastWorn: '2026-12-13' },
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
    date: '23 SEPTEMBER 2026',
    readTime: '1 MIN',
    excerpt: 'Photographer Cameron Hendry captures standout looks from the streets of London fashion week',
    author: 'Cameron Hendry',
    image: 'thoughts-london-fashion',
  },
  {
    id: 't2',
    headline: 'STREET STYLE IN COPENHAGEN',
    date: '18 SEPTEMBER 2026',
    readTime: '2 MIN',
    excerpt: 'The Scandinavian silhouettes that shaped fashion week — long coats and bold colors.',
    author: 'Mia Lindqvist',
    image: 'editorial-copenhagen-architecture',
  },
  {
    id: 't3',
    headline: 'ZOEY’S SLEEVELESS EDIT',
    date: '12 SEPTEMBER 2026',
    readTime: '1 MIN',
    excerpt: 'A look back at the season’s most photographed sleeveless looks, from studio to street.',
    author: 'Zoey Marchand',
    image: 'style-moodboard-collage',
  },
];

export const THOUGHT_ARTICLE_BODY = [
  'Between the black cabs of Soho and the steps of Somerset House, London Fashion Week once again turned the street into a runway. Our photographer Cameron Hendry spent four days tracking the silhouettes that really turned heads.',
  'On the trend side, three movements stand out: layered textures (lace over denim, knit over leather), short skirts worn with printed knee-high socks, and a confident comeback of seventies accessories — oversized structured bags, slim glasses and XXL jewelry.',
  'What stands out most is freedom: the most photographed looks mix eras without hesitation. A nineties floral dress with Dr. Martens, an oversized double-breasted suit with running sneakers, graphic prints worn head to toe.',
  'Our full selection — from lace dresses to the most unexpected combinations — is waiting in this season’s lookbook. And you, what are you wearing this year?',
];

export const OCCASIONS = [
  'Casual',
  'Everyday errands',
  'Date',
  'Appointment',
  'Remote work',
  'Cinema',
  'Night in',
  'Night out',
  'Work',
];
