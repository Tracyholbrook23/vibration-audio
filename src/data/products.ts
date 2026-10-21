/**
 * Sample catalog data.
 * Names, prices, URLs, and images mirror the live Vibration Audio store.
 * This file will be replaced by Wix Stores data once the headless connection is set up,
 * so keep the Product shape simple and close to what the Wix SDK returns.
 */

export type CategoryKey = 'cmax' | 'subwoofers' | 'amplifiers' | 'speakers';

export interface Category {
  key: CategoryKey;
  name: string;
  href: string;
  tagline: string;
  image: string;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  price: number;
  compareAtPrice?: number;
  priceFrom?: boolean;
  category: CategoryKey;
  image: string;
  inStock: boolean;
  variantCount?: number;
  badge?: string;
  options?: ProductOption[];
  description?: string;
}

export interface ProductOption {
  name: string;
  choices: string[];
}

/* Sample options. Real choices will come from each product's Wix variants. */
const subOptions: ProductOption[] = [
  { name: 'Ohm Load DVC', choices: ['D1 (1 ohm)', 'D2 (2 ohm)'] },
  { name: 'Size', choices: ['12"', '15"', '18"'] },
];

const wix = (file: string) => `https://static.wixstatic.com/media/${file}`;

export const categories: Category[] = [
  {
    key: 'cmax',
    name: 'CMAX Batteries',
    href: '/cmax',
    tagline: 'Hand-built lithium banks',
    image: wix('0c6021_e8ebcfcdc1b04fb7956d2a2f96796273~mv2.png'),
  },
  {
    key: 'subwoofers',
    name: 'Subwoofers',
    href: '/shop',
    tagline: 'DC Audio SPL and daily builds',
    image: wix('0c6021_3620dfe05e61403ab563d461583fb278~mv2.webp'),
  },
  {
    key: 'amplifiers',
    name: 'Amplifiers',
    href: '/shop-1',
    tagline: 'Mono blocks up to 20,000 W',
    image: wix('0c6021_1784ed0eeef84bf38718f9b9c8099e6a~mv2.webp'),
  },
  {
    key: 'speakers',
    name: 'Speakers',
    href: '/dc',
    tagline: 'Pro audio mids, horns, tweeters',
    image: wix('0c6021_9c8fd773ac7b437a86c76f4bc4228fbb~mv2.webp'),
  },
];

export const products: Product[] = [
  // CMAX Batteries
  { id: 'p1', slug: '90ah-cmax-lithium-bank', name: '90AH CMAX', price: 1299.99, category: 'cmax', image: wix('0c6021_e8ebcfcdc1b04fb7956d2a2f96796273~mv2.png'), inStock: true, badge: 'Best Seller' },
  { id: 'p2', slug: '45ah-cmax-lithium-bank', name: '45AH CMAX', price: 799.99, compareAtPrice: 920, category: 'cmax', image: wix('0c6021_ef3d5971d96f4ae2abd8e912b136eeeb~mv2.png'), inStock: true, badge: 'Sale' },
  { id: 'p3', slug: '90ah-long-configuration-cmax', name: '90AH Long Configuration CMAX', price: 1328, category: 'cmax', image: wix('0c6021_5eec2010be12475d8576798f4373ea78~mv2.png'), inStock: true },
  { id: 'p4', slug: '21-24ah-cmax-cells', name: '24AH CMAX Cells', price: 378, category: 'cmax', image: wix('0c6021_eb7cede4a52e47e28ede8fe6ee090e28~mv2.jpeg'), inStock: true },

  // Subwoofers
  { id: 'p5', slug: 'neo-elite-4-0-subwoofers', name: 'NEO Elite 4.0 Subwoofers', price: 2339.99, priceFrom: true, category: 'subwoofers', options: subOptions, image: wix('0c6021_bf0d89f5dd8a40eba8cd454187b85246~mv2.webp'), inStock: true, variantCount: 8 },
  { id: 'p6', slug: 'neo-elite-3-5-subwoofers', name: 'NEO Elite 3.5 Subwoofers', price: 2089.99, priceFrom: true, category: 'subwoofers', options: subOptions, image: wix('0c6021_3620dfe05e61403ab563d461583fb278~mv2.webp'), inStock: true, variantCount: 12 },
  { id: 'p7', slug: 'level-6-elite-subwoofers', name: 'Level 6 Elite Subwoofers', price: 1299.99, priceFrom: true, category: 'subwoofers', options: subOptions, image: wix('0c6021_f18eccad2a1f41e89015d22b310df21e~mv2.webp'), inStock: true, variantCount: 8 },
  { id: 'p8', slug: 'xl-elite-subwoofers', name: 'XL Elite Subwoofers', price: 834.99, priceFrom: true, category: 'subwoofers', options: subOptions, image: wix('0c6021_6a24b2eb531b4f3d8f64fdae5f66d30d~mv2.webp'), inStock: true, variantCount: 18 },
  { id: 'p9', slug: 'level-3-subwoofers', name: 'Level 3 Subwoofers', price: 329.99, priceFrom: true, category: 'subwoofers', options: subOptions, image: wix('0c6021_0f4e0198d5504dbd9cdc495d13bfe7aa~mv2.webp'), inStock: true, variantCount: 12 },
  { id: 'p10', slug: 'level-1-subwoofers', name: 'Level 1 Subwoofers', price: 139.99, priceFrom: true, category: 'subwoofers', options: subOptions, image: wix('0c6021_a928b030b4d74d6785ba8222c2e16664~mv2.webp'), inStock: true, variantCount: 4 },

  // Amplifiers
  { id: 'p11', slug: 'pitbull-20k-20-000-watt-mono-block-amplifier', name: 'PITBULL 20K Mono Block Amplifier', price: 3499.99, category: 'amplifiers', image: wix('0c6021_1784ed0eeef84bf38718f9b9c8099e6a~mv2.webp'), inStock: true, badge: 'Flagship' },
  { id: 'p12', slug: '10-0k-10-000-watt-mono-block-amplifier', name: '10.0k 10,000 Watt Mono Block Amplifier', price: 2639.99, category: 'amplifiers', image: wix('0c6021_46a7756f151f4e3183238e0a250dad46~mv2.webp'), inStock: true },
  { id: 'p13', slug: '5-0k-5000-watt-mono-block-amplifier', name: '5.0k 5000 Watt Mono Block Amplifier', price: 1694.99, category: 'amplifiers', image: wix('0c6021_21406abbc049445a91a0e2a0066d50d4~mv2.webp'), inStock: true },
  { id: 'p14', slug: '250-4-class-d-4-channel-amplifier', name: '250.4 Class D 4-Channel Amplifier', price: 699.99, category: 'amplifiers', image: wix('0c6021_aea8ca68353b4ab29d3d436d8baf1174~mv2.webp'), inStock: true },

  // Speakers
  { id: 'p15', slug: 'dc-audio-pro-audio-horn', name: 'DC Audio Pro Audio Horn', price: 199.99, category: 'speakers', image: wix('0c6021_9c8fd773ac7b437a86c76f4bc4228fbb~mv2.webp'), inStock: true },
  { id: 'p16', slug: 'dc-audio-neo-coaxial-cf-8-full-range-pro-audio', name: 'DC Audio NEO Coaxial CF 8" Pro Audio', price: 389.99, category: 'speakers', image: wix('0c6021_34dddec536614a869890ae89fdd51f89~mv2.webp'), inStock: true, variantCount: 2, options: [{ name: 'Impedance', choices: ['4 ohm', '8 ohm'] }] },
  { id: 'p17', slug: 'dc-audio-pro-audio-neo-bullet-super-tweeter', name: 'DC Audio NEO Bullet Super Tweeter', price: 54.99, category: 'speakers', image: wix('0c6021_ce5fa72949044eedb0fc39acebf633c6~mv2.webp'), inStock: true },
  { id: 'p18', slug: 'dc-audio-neo-cf-6-5-full-range-pro-audio', name: 'DC Audio NEO CF 6.5" Pro Audio', price: 139.99, category: 'speakers', image: wix('0c6021_44aabb6d863b417784c1e1fe4c37d110~mv2.webp'), inStock: false },
];

export const getCategory = (key: CategoryKey) => categories.find((c) => c.key === key)!;

export const getProductsByCategory = (key: CategoryKey) => products.filter((p) => p.category === key);

export const featuredProducts = ['p1', 'p6', 'p11', 'p2', 'p12', 'p8', 'p15', 'p5']
  .map((id) => products.find((p) => p.id === id))
  .filter((p): p is Product => Boolean(p));

export const formatPrice = (value: number) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(value);
