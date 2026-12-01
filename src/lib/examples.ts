import type { ImageMetadata } from 'astro';
import examplesData from '../data/examples.json';
import features from '../data/features.json';
import type { Locale } from '../i18n/utils';

export type ExampleKind = 'landing' | 'website' | 'webapp' | 'automation';

export interface ExampleEntry {
  id: string;
  kind: ExampleKind;
  url: string;
  featured: boolean;
  translations: Record<Locale, {
    title: string;
    description: string;
    alt: { desktop: string; mobile: string };
  }>;
}

// Set showExamples to true in src/data/features.json to bring the section, nav item and /exemplos back.
export const examples = features.showExamples ? (examplesData as ExampleEntry[]) : [];

const images = import.meta.glob('../assets/examples/*.png', {
  eager: true,
  import: 'default'
}) as Record<string, ImageMetadata>;

export function exampleImage(id: string, size: 'desktop' | 'mobile'): ImageMetadata {
  const file = `${id}-${size}.png`;
  const key = Object.keys(images).find((candidate) => candidate.endsWith(file));
  const image = key ? images[key] : undefined;
  if (!image) throw new Error(`Missing screenshot ${file}`);
  return image;
}

export function featuredExamples(limit = 3): ExampleEntry[] {
  return examples.filter((example) => example.featured).slice(0, limit);
}

export function examplesPagePath(locale: Locale): string {
  return locale === 'pt' ? '/exemplos' : '/en/examples';
}

export function isExamplesPage(pathname: string): boolean {
  const path = pathname.replace(/\/$/, '') || '/';
  return path === '/exemplos' || path === '/en/examples';
}
