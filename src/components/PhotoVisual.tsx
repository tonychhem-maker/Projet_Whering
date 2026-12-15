import { Image, StyleSheet, View, type DimensionValue, type ImageSourcePropType, type StyleProp, type ViewStyle } from 'react-native';

/** Real photo assets bundled with the app (assets/images_app). */
export type AppImageKey =
  | 'community-outfit-flatlay'
  | 'community-outfit-stack'
  | 'editorial-copenhagen-architecture'
  | 'style-moodboard-collage'
  | 'thoughts-london-fashion'
  | 'wardrobe-beige-sneakers'
  | 'wardrobe-beige-tank'
  | 'wardrobe-black-jeans'
  | 'wardrobe-black-velvet-dress'
  | 'wardrobe-burgundy-dress'
  | 'wardrobe-cargo-pants'
  | 'wardrobe-cream-sneakers'
  | 'wardrobe-grey-hoodie'
  | 'wardrobe-grey-zip-hoodie'
  | 'wardrobe-hiking-boots'
  | 'wardrobe-red-floral-dress'
  | 'wardrobe-white-graphic-tee'
  | 'wishlist-leather-bag';

const PHOTOS: Record<AppImageKey, ImageSourcePropType> = {
  'community-outfit-flatlay': require('../../assets/images_app/community-outfit-flatlay.jpg'),
  'community-outfit-stack': require('../../assets/images_app/community-outfit-stack.jpg'),
  'editorial-copenhagen-architecture': require('../../assets/images_app/editorial-copenhagen-architecture.jpg'),
  'style-moodboard-collage': require('../../assets/images_app/style-moodboard-collage.jpg'),
  'thoughts-london-fashion': require('../../assets/images_app/thoughts-london-fashion.jpg'),
  'wardrobe-beige-sneakers': require('../../assets/images_app/wardrobe-beige-sneakers.jpg'),
  'wardrobe-beige-tank': require('../../assets/images_app/wardrobe-beige-tank.jpg'),
  'wardrobe-black-jeans': require('../../assets/images_app/wardrobe-black-jeans.jpg'),
  'wardrobe-black-velvet-dress': require('../../assets/images_app/wardrobe-black-velvet-dress.jpg'),
  'wardrobe-burgundy-dress': require('../../assets/images_app/wardrobe-burgundy-dress.jpg'),
  'wardrobe-cargo-pants': require('../../assets/images_app/wardrobe-cargo-pants.jpg'),
  'wardrobe-cream-sneakers': require('../../assets/images_app/wardrobe-cream-sneakers.jpg'),
  'wardrobe-grey-hoodie': require('../../assets/images_app/wardrobe-grey-hoodie.jpg'),
  'wardrobe-grey-zip-hoodie': require('../../assets/images_app/wardrobe-grey-zip-hoodie.jpg'),
  'wardrobe-hiking-boots': require('../../assets/images_app/wardrobe-hiking-boots.jpg'),
  'wardrobe-red-floral-dress': require('../../assets/images_app/wardrobe-red-floral-dress.jpg'),
  'wardrobe-white-graphic-tee': require('../../assets/images_app/wardrobe-white-graphic-tee.jpg'),
  'wishlist-leather-bag': require('../../assets/images_app/wishlist-leather-bag.jpg'),
};

export const APP_IMAGE_KEYS = Object.keys(PHOTOS) as AppImageKey[];

export function isAppImageKey(value: unknown): value is AppImageKey {
  return typeof value === 'string' && value in PHOTOS;
}

/** Neutral studio backdrop matching the product photos. */
export const PHOTO_BG = '#F2F0ED';

type Props = {
  image?: AppImageKey;
  /** Optional local/remote image (e.g. a user-uploaded wardrobe photo) that overrides the bundled asset. */
  uri?: string | null;
  width?: DimensionValue;
  height?: DimensionValue;
  fit?: 'contain' | 'cover';
  style?: StyleProp<ViewStyle>;
};

/** Displays one of the bundled app photos (or a custom uploaded uri), clipped to its container. */
export default function PhotoVisual({ image, uri, width = '100%', height = '100%', fit = 'cover', style }: Props) {
  const source = uri ? { uri } : image ? PHOTOS[image] : null;
  return (
    <View style={[{ width, height, overflow: 'hidden', backgroundColor: PHOTO_BG }, style]}>
      {source ? <Image source={source} resizeMode={fit} style={styles.image} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
});
