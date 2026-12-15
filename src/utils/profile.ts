import type { StylistProfile } from '../store/appStore';

export function formatProfileForPrompt(profile: StylistProfile): string {
  const parts: string[] = [];
  if (profile.city) parts.push(`city: ${profile.city}`);
  if (profile.morphology) parts.push(`morphology: ${profile.morphology}`);
  if (profile.colorimetry) parts.push(`colorimetry: ${profile.colorimetry}`);
  if (profile.height) parts.push(`height: ${profile.height}`);
  const sizes = [
    profile.sizes.top ? `top ${profile.sizes.top}` : '',
    profile.sizes.bottom ? `bottom ${profile.sizes.bottom}` : '',
    profile.sizes.shoes ? `shoes ${profile.sizes.shoes}` : '',
  ].filter(Boolean);
  if (sizes.length > 0) parts.push(`sizes: ${sizes.join(', ')}`);
  if (profile.stylePreferences.length > 0) {
    parts.push(`style preferences: ${profile.stylePreferences.join(', ')}`);
  }
  if (profile.favoriteColors.length > 0) {
    parts.push(`favorite colors: ${profile.favoriteColors.join(', ')}`);
  }
  if (profile.avoidColors.length > 0) {
    parts.push(`colors to avoid: ${profile.avoidColors.join(', ')}`);
  }
  if (profile.budget) parts.push(`budget: ${profile.budget}`);
  if (profile.habits) parts.push(`wearing habits: ${profile.habits}`);
  if (parts.length === 0) return '';
  return `\n\n(My stylist profile — use it to personalize advice, outfits and packing: ${parts.join('; ')})`;
}
