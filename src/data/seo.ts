/** Structured data (schema.org) so Google keeps showing price, stock, and business info. */
import { FACEBOOK_URL, INSTAGRAM_URL } from './socials';
import { wixImage, type CatalogProduct } from './products';

/** Production domain. Canonical links always point here, even on preview builds. */
export const SITE_URL = 'https://www.vibrationaudio.net';

export const organizationLd = {
  '@context': 'https://schema.org',
  '@type': 'Store',
  name: 'Vibration Audio',
  url: SITE_URL,
  telephone: '+1-512-373-5949',
  email: 'vibrationaudio@yahoo.com',
  address: { '@type': 'PostalAddress', addressLocality: 'Austin', addressRegion: 'TX', addressCountry: 'US' },
  sameAs: [FACEBOOK_URL, INSTAGRAM_URL],
};

export function productLd(p: CatalogProduct, description: string) {
  const url = `${SITE_URL}/product-page/${p.slug}`;
  const prices = p.variants.length ? p.variants.map((v) => v.price) : [p.price];
  const low = Math.min(...prices);
  const high = Math.max(...prices);
  const availability = `https://schema.org/${p.inStock ? 'InStock' : 'OutOfStock'}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    description,
    image: p.images.map((id) => wixImage(id, 1200)),
    url,
    offers:
      low === high
        ? { '@type': 'Offer', price: low.toFixed(2), priceCurrency: 'USD', availability, url, itemCondition: 'https://schema.org/NewCondition' }
        : { '@type': 'AggregateOffer', lowPrice: low.toFixed(2), highPrice: high.toFixed(2), offerCount: prices.length, priceCurrency: 'USD', availability, url },
  };
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
  };
}
