export interface CatalogPhotoProfile {
  aspectRatio: number;
  backgroundColor: string;
}

const profiles = new Map<string, CatalogPhotoProfile>([
  ['rr-delux-cars', { aspectRatio: 1.63, backgroundColor: '#dfe0df' }],
]);

export function catalogPhotoProfile(slug: string) {
  return profiles.get(slug) ?? null;
}
