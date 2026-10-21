/**
 * Product catalog for the preview build.
 * catalog.json is a snapshot of the live Wix store (names, prices, sale prices, photos,
 * options, per-variant prices, descriptions). It gets replaced by live Wix Stores data
 * once the headless connection is set up, so keep the shape close to the Wix SDK.
 */
import catalog from './catalog.json';

export type CategoryKey = 'cmax' | 'subwoofers' | 'amplifiers' | 'speakers';

export interface Category {
  key: CategoryKey;
  name: string;
  href: string;
  tagline: string;
  intro: string;
  image: string;
}

export interface ProductOption {
  name: string;
  choices: string[];
}

export interface ProductVariant {
  choices: string[];
  price: number;
  comparePrice: number | null;
  inStock: boolean;
}

export interface Product {
  slug: string;
  name: string;
  price: number;
  compareAtPrice: number | null;
  /** null = live as a product page but not listed in a category on the current site */
  category: CategoryKey | null;
  order: number;
  inStock: boolean;
  ribbon: string | null;
  images: string[];
  options: ProductOption[];
  variants: ProductVariant[];
  description: string;
}

/** Wix image CDN, resized */
export const wixImage = (id: string, size = 800) =>
  `https://static.wixstatic.com/media/${id}/v1/fit/w_${size},h_${size},q_85/${id}`;

export const products = (catalog as Product[]).map((p) => ({
  ...p,
  priceFrom: p.variants.length > 1 && new Set(p.variants.map((v) => v.price)).size > 1,
}));

export type CatalogProduct = (typeof products)[number];

export const categories: Category[] = [
  {
    key: 'cmax',
    name: 'CMAX Batteries',
    href: '/cmax',
    tagline: 'Hand-built lithium banks',
    intro: 'CMAX lithium banks and cells built with Panasonic cells and assembled by hand in Austin, TX.',
    image: '/images/cmax-hero-900.webp',
  },
  {
    key: 'subwoofers',
    name: 'Subwoofers',
    href: '/shop',
    tagline: 'DC Audio subwoofers',
    intro: 'DC Audio subwoofers from the Level 1 up to the NEO Elite 4.0, in multiple sizes and voice coil options.',
    image: wixImage('0c6021_3620dfe05e61403ab563d461583fb278~mv2.webp', 600),
  },
  {
    key: 'amplifiers',
    name: 'Amplifiers',
    href: '/shop-1',
    tagline: 'DC Audio amplifiers',
    intro: 'DC Audio mono block and multi-channel amplifiers, up to the 20,000 watt PITBULL 20k.',
    image: wixImage('0c6021_1784ed0eeef84bf38718f9b9c8099e6a~mv2.webp', 600),
  },
  {
    key: 'speakers',
    name: 'Speakers',
    href: '/dc',
    tagline: 'DC Audio pro audio',
    intro: 'DC Audio pro audio midranges, coaxials, horns, and tweeters.',
    image: wixImage('0c6021_9c8fd773ac7b437a86c76f4bc4228fbb~mv2.webp', 600),
  },
];

export const getCategory = (key: CategoryKey) => categories.find((c) => c.key === key)!;

export const getProductsByCategory = (key: CategoryKey) =>
  products.filter((p) => p.category === key).sort((a, b) => a.order - b.order);

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);

export const featuredProducts = [
  '90ah-cmax-lithium-bank',
  '45ah-cmax-lithium-bank',
  'neo-elite-3-5-subwoofers',
  'pitbull-20k-20-000-watt-mono-block-amplifier',
  '90ah-long-configuration-cmax',
  'xl-elite-subwoofers',
  '10-0k-10-000-watt-mono-block-amplifier',
  'dc-audio-pro-audio-horn',
]
  .map(getProduct)
  .filter((p): p is CatalogProduct => Boolean(p));

export const formatPrice = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
