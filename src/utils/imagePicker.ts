import * as ImagePicker from 'expo-image-picker';
import { Platform } from 'react-native';

export type PickedImage = {
  uri: string;
  dataUrl: string;
  mimeType: string;
  fileName: string;
};

async function shrinkDataUrl(
  dataUrl: string,
  mimeType: string,
  maxSize = 1100,
): Promise<{ dataUrl: string; mimeType: string }> {
  const doc = (globalThis as any).document;
  if (!doc) return { dataUrl, mimeType };
  return new Promise((resolve) => {
    const img = new (globalThis as any).Image();
    img.onload = () => {
      try {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = doc.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve({ dataUrl, mimeType });
          return;
        }
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);
        resolve({ dataUrl: canvas.toDataURL('image/jpeg', 0.82), mimeType: 'image/jpeg' });
      } catch {
        resolve({ dataUrl, mimeType });
      }
    };
    img.onerror = () => resolve({ dataUrl, mimeType });
    img.src = dataUrl;
  });
}

function pickOnWeb(source: 'gallery' | 'camera'): Promise<PickedImage | null> {
  const doc = (globalThis as any).document;
  if (!doc) return Promise.resolve(null);
  return new Promise((resolve) => {
    const input = doc.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.style.display = 'none';
    if (source === 'camera') input.setAttribute('capture', 'environment');
    doc.body.appendChild(input);
    let settled = false;
    const finish = (value: PickedImage | null) => {
      if (settled) return;
      settled = true;
      try {
        input.remove();
      } catch {
        // ignore
      }
      resolve(value);
    };
    input.onchange = () => {
      const file = input.files && input.files[0];
      if (!file) {
        finish(null);
        return;
      }
      const reader = new (globalThis as any).FileReader();
      reader.onload = async () => {
        let dataUrl = String(reader.result ?? '');
        let mimeType = file.type || 'image/jpeg';
        try {
          const shrunk = await shrinkDataUrl(dataUrl, mimeType);
          dataUrl = shrunk.dataUrl;
          mimeType = shrunk.mimeType;
        } catch {
          // keep original data URL
        }
        finish({
          uri: dataUrl,
          dataUrl,
          mimeType,
          fileName: file.name || 'photo.jpg',
        });
      };
      reader.onerror = () => finish(null);
      reader.readAsDataURL(file);
    };
    input.addEventListener('cancel', () => finish(null));
    input.click();
  });
}

async function pickOnNative(source: 'gallery' | 'camera'): Promise<PickedImage | null> {
  if (source === 'camera') {
    const permission = await ImagePicker.requestCameraPermissionsAsync();
    if (!permission.granted) throw new Error('Camera permission was denied.');
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 0.7,
      base64: true,
    });
    return readNativeResult(result);
  }
  const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!permission.granted) throw new Error('Gallery permission was denied.');
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: false,
    quality: 0.7,
    base64: true,
  });
  return readNativeResult(result);
}

function readNativeResult(result: ImagePicker.ImagePickerResult): PickedImage | null {
  if (result.canceled || !result.assets || result.assets.length === 0) return null;
  const asset = result.assets[0];
  if (!asset.base64) return null;
  const mimeType = asset.mimeType || 'image/jpeg';
  return {
    uri: asset.uri,
    dataUrl: `data:${mimeType};base64,${asset.base64}`,
    mimeType,
    fileName: asset.fileName || 'photo.jpg',
  };
}

/** Opens the gallery or camera and returns a data URL ready to attach/send to the AI. */
export async function pickImage(source: 'gallery' | 'camera'): Promise<PickedImage | null> {
  if (Platform.OS === 'web') return pickOnWeb(source);
  return pickOnNative(source);
}
