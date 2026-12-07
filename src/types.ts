export type CategoryId =
  | 'mechanics'
  | 'electromagnetism'
  | 'waves'
  | 'thermodynamics'
  | 'modern'
  | 'astro';

export type LabId = 'projectile' | 'orbit' | 'waves' | 'electric';

export const CATEGORY_LABELS: Record<CategoryId, string> = {
  mechanics: 'Mechanics',
  electromagnetism: 'Electromagnetism',
  waves: 'Waves & Optics',
  thermodynamics: 'Thermodynamics',
  modern: 'Modern Physics',
  astro: 'Astrophysics',
};
