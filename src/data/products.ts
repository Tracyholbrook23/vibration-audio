/**
 * Product catalog. Products load live from Richie's Wix store (see wixCatalog.ts).
 * Pages call getCatalog() once at the top and use the helpers it returns.
 * catalog.json is only a fallback snapshot plus the category and sort order.
 */
import { loadProducts } from './wixCatalog';
import { productImage, wixImage } from './images';

export { productImage, wixImage };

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
  /** Wix variant ID, used when adding to the cart */
  id?: string;
  choices: string[];
  price: number;
  comparePrice: number | null;
  inStock: boolean;
}

export interface Product {
  /** Wix product ID */
  id?: string;
  /** Wix variant ID for products without options */
  variantId?: string;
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


const withPriceFrom = (p: Product) => ({
  ...p,
  priceFrom: p.variants.length > 1 && new Set(p.variants.map((v) => v.price)).size > 1,
});

export type CatalogProduct = ReturnType<typeof withPriceFrom>;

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
    image: productImage('0c6021_3620dfe05e61403ab563d461583fb278~mv2.webp', 600),
  },
  {
    key: 'amplifiers',
    name: 'Amplifiers',
    href: '/shop-1',
    tagline: 'DC Audio amplifiers',
    intro: 'DC Audio mono block and multi-channel amplifiers, up to the 20,000 watt PITBULL 20k.',
    image: productImage('0c6021_1784ed0eeef84bf38718f9b9c8099e6a~mv2.webp', 600),
  },
  {
    key: 'speakers',
    name: 'Speakers',
    href: '/dc',
    tagline: 'DC Audio pro audio',
    intro: 'DC Audio pro audio midranges, coaxials, horns, and tweeters.',
    image: productImage('0c6021_9c8fd773ac7b437a86c76f4bc4228fbb~mv2.webp', 600),
  },
];

export const getCategory = (key: CategoryKey) => categories.find((c) => c.key === key)!;

const featuredSlugs = [
  '90ah-cmax-lithium-bank',
  '45ah-cmax-lithium-bank',
  'neo-elite-3-5-subwoofers',
  'pitbull-20k-20-000-watt-mono-block-amplifier',
  '90ah-long-configuration-cmax',
  'xl-elite-subwoofers',
  '10-0k-10-000-watt-mono-block-amplifier',
  'dc-audio-pro-audio-horn',
];

/** Live catalog plus lookup helpers. Call once per page: `const catalog = await getCatalog();` */
export async function getCatalog() {
  const products = (await loadProducts()).map(withPriceFrom);
  const getProduct = (slug: string) => products.find((p) => p.slug === slug);
  const getProductsByCategory = (key: CategoryKey) =>
    products.filter((p) => p.category === key).sort((a, b) => a.order - b.order);
  const featuredProducts = featuredSlugs.map(getProduct).filter((p): p is CatalogProduct => Boolean(p));
  return { products, getProduct, getProductsByCategory, featuredProducts };
}

export type Catalog = Awaited<ReturnType<typeof getCatalog>>;

export const formatPrice = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
