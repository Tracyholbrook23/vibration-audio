/**
 * "Complete your build" suggestions on product pages, plus which products have a studio video.
 * These are starting picks by category and price range. Have Richie confirm or swap them:
 * change the slugs below and every product page updates.
 */
import type { Catalog, CatalogProduct } from './products';

type Rule = { when: (p: CatalogProduct) => boolean; slugs: string[] };

const isSub = (p: CatalogProduct) => p.category === 'subwoofers' || p.slug === 'm4-8-subwoofer';
const isMonoAmp = (p: CatalogProduct) => /mono block|1-channel|blitz/i.test(p.name);
const isFourChannel = (p: CatalogProduct) => /4-channel/i.test(p.name);
const isSpeaker = (p: CatalogProduct) => p.category === 'speakers' || /tweeter/i.test(p.name);

const rules: Rule[] = [
  // Entry subwoofers: a mid-size mono block and the 45AH bank
  { when: (p) => isSub(p) && p.price < 500, slugs: ['2-5k-2500-watt-mono-block-amplifier', '45ah-cmax-lithium-bank'] },
  // Competition subwoofers: a big mono block and the 90AH bank
  { when: (p) => isSub(p), slugs: ['9-0k-9000-watt-mono-block-amplifier', '90ah-cmax-lithium-bank'] },
  // Smaller mono blocks: the 45AH bank and a Level 4 sub
  { when: (p) => isMonoAmp(p) && p.price < 1000, slugs: ['45ah-cmax-lithium-bank', 'level-4-subwoofers'] },
  // Big mono blocks: the 90AH bank and the NEO Elite 3.5
  { when: (p) => isMonoAmp(p), slugs: ['90ah-cmax-lithium-bank', 'neo-elite-3-5-subwoofers'] },
  // 4-channel amps: speakers and a tweeter
  { when: (p) => isFourChannel(p), slugs: ['dc-audio-neo-cf-8-full-range-pro-audio', 'dc-audio-pro-audio-tweeter'] },
  // Speakers and tweeters: a 4-channel amp and the horn
  { when: (p) => isSpeaker(p), slugs: ['250-4-class-d-4-channel-amplifier', 'dc-audio-pro-audio-horn'] },
  // CMAX banks and cells: something to power
  { when: (p) => p.category === 'cmax', slugs: ['9-0k-9000-watt-mono-block-amplifier', 'neo-elite-3-5-subwoofers'] },
];

export function getBuildAddons(product: CatalogProduct, { getProduct }: Catalog): CatalogProduct[] {
  const rule = rules.find((r) => r.when(product));
  if (!rule) return [];
  return rule.slugs
    .filter((s) => s !== product.slug)
    .map(getProduct)
    .filter((p): p is CatalogProduct => Boolean(p));
}

/* Products with a studio video (files in /public/video and /public/images/cinematic) */
export const productVideos: Record<string, string> = {
  '45ah-cmax-lithium-bank': 'hero-45ah',
  '90ah-long-configuration-cmax': 'cmax-90ah',
  'neo-elite-3-5-subwoofers': 'sub',
  '9-0k-9000-watt-mono-block-amplifier': 'amp',
  'dc-audio-neo-cf-8-full-range-pro-audio': 'speaker',
};
