import { Image, View, type StyleProp, type ViewStyle } from 'react-native';

export type AtlasAssetKey =
  | 'community-foxhound-tee'
  | 'community-outfit-stack'
  | 'community-style-submission'
  | 'style-moodboard-collage'
  | 'thoughts-london-fashion'
  | 'wardrobe-beige-tank'
  | 'wardrobe-black-velvet-dress'
  | 'wardrobe-burgundy-dress'
  | 'wardrobe-cargo-pants'
  | 'wardrobe-grey-hoodie'
  | 'wardrobe-hiking-boots'
  | 'wardrobe-red-floral-dress'
  | 'wishlist-collage';

type AtlasRect = { x: number; y: number; width: number; height: number };

const ATLAS = require('../../assets/whering/atlas.jpg');
const ATLAS_WIDTH = 288;
const ATLAS_HEIGHT = 360;

// Coordinates refer to the optimized 288 × 360 sprite atlas.
const ASSETS: Record<AtlasAssetKey, AtlasRect> = {
  'community-foxhound-tee': { x: 2, y: 13, width: 68, height: 64 },
  'community-outfit-stack': { x: 86.5, y: 2, width: 42.5, height: 86 },
  'community-style-submission': { x: 150, y: 2, width: 59.5, height: 86 },
  'style-moodboard-collage': { x: 218, y: 19, width: 68, height: 51.5 },
  'thoughts-london-fashion': { x: 2, y: 110, width: 68, height: 49.5 },
  'wardrobe-beige-tank': { x: 76, y: 92, width: 63.5, height: 86 },
  'wardrobe-black-velvet-dress': { x: 146, y: 97.5, width: 68, height: 74.5 },
  'wardrobe-burgundy-dress': { x: 221, y: 92, width: 62, height: 86 },
  'wardrobe-cargo-pants': { x: 13.5, y: 182, width: 45, height: 86 },
  'wardrobe-grey-hoodie': { x: 79, y: 182, width: 57.5, height: 86 },
  'wardrobe-hiking-boots': { x: 146, y: 184, width: 68, height: 82 },
  'wardrobe-red-floral-dress': { x: 227, y: 182, width: 50, height: 86 },
  'wishlist-collage': { x: 2, y: 279.5, width: 68, height: 71 },
};

type Props = {
  asset: AtlasAssetKey;
  width: number;
  height: number;
  fit?: 'contain' | 'cover';
  style?: StyleProp<ViewStyle>;
};

/** Displays one photograph cropped from the shared local sprite atlas. */
export default function CroppedVisual({ asset, width, height, fit = 'contain', style }: Props) {
  const crop = ASSETS[asset];
  const scale = fit === 'cover'
    ? Math.max(width / crop.width, height / crop.height)
    : Math.min(width / crop.width, height / crop.height);
  const imageWidth = ATLAS_WIDTH * scale;
  const imageHeight = ATLAS_HEIGHT * scale;
  const left = (width - crop.width * scale) / 2 - crop.x * scale;
  const top = (height - crop.height * scale) / 2 - crop.y * scale;

  return (
    <View style={[{ width, height, overflow: 'hidden' }, style]}>
      <Image
        source={ATLAS}
        resizeMode="stretch"
        style={{ position: 'absolute', width: imageWidth, height: imageHeight, left, top }}
      />
    </View>
  );
}
