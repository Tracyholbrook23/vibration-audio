/**
 * Live product catalog from Richie's Wix store (Catalog V3).
 *
 * Runs on the server only. Prices, stock, variants, photos, ribbons and descriptions
 * come straight from his Wix dashboard, so his edits show up on the site within a minute.
 *
 * Category and sort order still come from catalog.json, because those match how the
 * current site groups products. A brand new product picks up its category from the
 * Wix category it shares with existing products.
 *
 * If Wix can't be reached, the last good copy is used, and before the first good copy
 * the catalog.json snapshot is used, so the shop never shows up empty.
 */
import { productsV3, readOnlyVariantsV3 } from '@wix/stores';
import snapshot from './catalog.json';
import type { CategoryKey, Product, ProductOption, ProductVariant } from './products';

/** How long a fetched catalog is reused before asking Wix again */
const CACHE_MS = 60_000;

const PRODUCT_FIELDS = ['PLAIN_DESCRIPTION', 'MEDIA_ITEMS_INFO', 'CURRENCY'] as const;

type WixProduct = Awaited<ReturnType<typeof productsV3.getProduct>>;
type WixVariant = Awaited<ReturnType<ReturnType<typeof readOnlyVariantsV3.queryVariants>['find']>>['items'][number];

const snapshotProducts = snapshot as Product[];
const snapshotBySlug = new Map(snapshotProducts.map((p) => [p.slug, p]));

let cached: { at: number; products: Product[] } | null = null;
let inFlight: Promise<Product[]> | null = null;

const toNumber = (value: unknown) => {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

/** Wix stores descriptions as HTML. The product page expects plain text lines with "•" bullets. */
function htmlToText(html: string): string {
  return html
    .replace(/<li[^>]*>/gi, '\n• ')
    .replace(/<\/(p|div|h[1-6]|li|ul|ol)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim();
}

async function fetchAllVariants(): Promise<WixVariant[]> {
  const all: WixVariant[] = [];
  let page = await readOnlyVariantsV3.queryVariants().limit(100).find();
  all.push(...page.items);
  while (page.hasNext()) {
    page = await page.next();
    all.push(...page.items);
  }
  return all;
}

function mapProduct(p: NonNullable<WixProduct>, variants: WixVariant[], categoryByWixId: Map<string, CategoryKey>): Product {
  const snap = snapshotBySlug.get(p.slug ?? '');

  const options: ProductOption[] = (p.options ?? []).map((o) => ({
    name: o.name ?? '',
    choices: (o.choicesSettings?.choices ?? []).filter((c) => c.visible !== false).map((c) => c.name ?? ''),
  }));

  const mappedVariants: ProductVariant[] = options.length
    ? variants
        .filter((v) => v.visible !== false)
        .map((v) => {
          const byOption = new Map((v.optionChoices ?? []).map((c) => [c.optionChoiceNames?.optionName, c.optionChoiceNames?.choiceName]));
          return {
            id: v._id ?? undefined,
            choices: options.map((o) => byOption.get(o.name) ?? ''),
            price: toNumber(v.price?.actualPrice?.amount) ?? 0,
            comparePrice: toNumber(v.price?.compareAtPrice?.amount),
            inStock: v.inventoryStatus?.inStock !== false,
          };
        })
    : [];

  const price = toNumber(p.actualPriceRange?.minValue?.amount) ?? mappedVariants[0]?.price ?? 0;
  const compare = toNumber(p.compareAtPriceRange?.minValue?.amount);
  const singleVariant = !options.length ? variants[0] : undefined;

  const category =
    snap?.category ?? (p.mainCategoryId ? categoryByWixId.get(p.mainCategoryId) : undefined) ?? null;

  return {
    id: p._id ?? undefined,
    variantId: singleVariant?._id ?? undefined,
    slug: p.slug ?? '',
    name: p.name ?? '',
    price,
    compareAtPrice: compare && compare > price ? compare : null,
    category,
    order: snap?.order ?? 999,
    inStock: p.inventory?.availabilityStatus !== 'OUT_OF_STOCK',
    ribbon: p.ribbon?.name ?? null,
    images: (p.media?.itemsInfo?.items ?? []).map((m) => m._id ?? '').filter(Boolean),
    options,
    variants: mappedVariants,
    description: htmlToText(p.plainDescription ?? '') || snap?.description || '',
  };
}

async function fetchLive(): Promise<Product[]> {
  const [productsPage, variants] = await Promise.all([
    productsV3.queryProducts({ fields: [...PRODUCT_FIELDS] }).limit(100).find(),
    fetchAllVariants(),
  ]);

  const items = productsPage.items.filter((p) => p.visible !== false && p.slug);

  /* Learn which Wix category ID means which of our categories, from products we already know */
  const categoryByWixId = new Map<string, CategoryKey>();
  for (const p of items) {
    const snap = snapshotBySlug.get(p.slug ?? '');
    if (snap?.category && p.mainCategoryId && !categoryByWixId.has(p.mainCategoryId)) {
      categoryByWixId.set(p.mainCategoryId, snap.category);
    }
  }

  const variantsByProduct = new Map<string, WixVariant[]>();
  for (const v of variants) {
    const id = v.productData?.productId;
    if (!id) continue;
    if (!variantsByProduct.has(id)) variantsByProduct.set(id, []);
    variantsByProduct.get(id)!.push(v);
  }

  return items.map((p) => mapProduct(p, variantsByProduct.get(p._id ?? '') ?? [], categoryByWixId));
}

/** All visible products, live from Wix, reused for up to a minute */
export async function loadProducts(): Promise<Product[]> {
  if (cached && Date.now() - cached.at < CACHE_MS) return cached.products;
  if (!inFlight) {
    inFlight = fetchLive()
      .then((products) => {
        if (products.length) cached = { at: Date.now(), products };
        return cached?.products ?? snapshotProducts;
      })
      .catch((error) => {
        console.error('[wixCatalog] Could not load products from Wix, using fallback.', error);
        return cached?.products ?? snapshotProducts;
      })
      .finally(() => {
        inFlight = null;
      });
  }
  return inFlight;
}
