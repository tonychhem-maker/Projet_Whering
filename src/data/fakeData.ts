import type { ClothingIconName } from '../components/FakeVisual';
import type { AtlasAssetKey } from '../components/CroppedVisual';

export type FakeItem = {
  id: string;
  name: string;
  category: string;
  icon: ClothingIconName;
  bg: string;
  atlasAsset?: AtlasAssetKey;
  hidden?: boolean;
  favorite?: boolean;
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
  { id: 'i1', name: 'Bottines de randonnée', category: 'Chaussures', icon: 'shoe-formal', bg: '#E9E4D8', atlasAsset: 'wardrobe-hiking-boots', hidden: true },
  { id: 'i2', name: 'Robe rouge à fleurs', category: 'Robes', icon: 'hanger', bg: '#FAE7E7', atlasAsset: 'wardrobe-red-floral-dress', hidden: true },
  { id: 'i3', name: 'Hoodie gris', category: 'Hauts', icon: 'tshirt-crew', bg: '#ECECEC', atlasAsset: 'wardrobe-grey-hoodie', hidden: true },
  { id: 'i4', name: 'Robe bordeaux à pois', category: 'Robes', icon: 'hanger', bg: '#F4E3E3', atlasAsset: 'wardrobe-burgundy-dress', hidden: true },
  { id: 'i5', name: 'T-shirt blanc graphique', category: 'Hauts', icon: 'tshirt-v', bg: '#F2F0EB' },
  { id: 'i6', name: 'Sac bandoulière bleu', category: 'Sacs', icon: 'bag-personal', bg: '#E4EAF2', favorite: true },
  { id: 'i7', name: 'Pantalon cargo', category: 'Bas', icon: 'hanger', bg: '#E9E8DF', atlasAsset: 'wardrobe-cargo-pants' },
  { id: 'i8', name: 'Sneakers blanches', category: 'Chaussures', icon: 'shoe-sneaker', bg: '#EEF0EA', favorite: true },
  { id: 'i9', name: 'Lunettes de soleil', category: 'Accessoires', icon: 'sunglasses', bg: '#F7ECD8', hidden: true },
  { id: 'i10', name: 'Montre argentée', category: 'Accessoires', icon: 'watch', bg: '#ECEEF0' },
  { id: 'i11', name: 'Collier doré', category: 'Accessoires', icon: 'necklace', bg: '#FAF0E4' },
  { id: 'i12', name: 'Jupe plissée', category: 'Bas', icon: 'hanger', bg: '#F1E9E4' },
  { id: 'i13', name: 'Top noir en dentelle', category: 'Hauts', icon: 'tshirt-v', bg: '#E8E8EC', favorite: true },
  { id: 'i14', name: 'Escarpins vernis', category: 'Chaussures', icon: 'shoe-heel', bg: '#F6E8EE' },
];

export type Thought = {
  id: string;
  headline: string;
  date: string;
  readTime: string;
  excerpt: string;
  author: string;
  bg: string;
  atlasAsset?: AtlasAssetKey;
};

export const THOUGHTS: Thought[] = [
  {
    id: 't1',
    headline: 'WHAT ARE YOU WHERING AT LONDON FASHION WEEK?',
    date: '23 SEPTEMBRE 2026',
    readTime: '1 MIN',
    excerpt: 'Photographer Cameron Hendry captures standout looks from the streets of London fashion week',
    author: 'Cameron Hendry',
    bg: '#D8C3E8',
    atlasAsset: 'thoughts-london-fashion',
  },
  {
    id: 't2',
    headline: 'STREET STYLE À COPENHAGEN',
    date: '18 SEPTEMBRE 2026',
    readTime: '2 MIN',
    excerpt: 'Les silhouettes scandinaves qui ont marqué la fashion week — manteaux longs, couleurs franches.',
    author: 'Mia Lindqvist',
    bg: '#F2D8C9',
  },
  {
    id: 't3',
    headline: 'ZOEY’S SLEEVELESS EDIT',
    date: '12 SEPTEMBRE 2026',
    readTime: '1 MIN',
    excerpt: 'Retour sur les looks sans manches les plus photographiés de la saison, du studio à la rue.',
    author: 'Zoey Marchand',
    bg: '#DCE8D8',
  },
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
