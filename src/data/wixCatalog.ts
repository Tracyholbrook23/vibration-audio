/**
 * Live product catalog from Richie's Wix store (Catalog V3).
 *
 * Runs on the server only. Prices, stock, variants, photos, ribbons and descriptions
 * come straight from his Wix dashboard, so his edits show up on the site within a minute.
 *
 * Categories and their order come from Richie's Wix categories (Catalog > Categories),
 * so adding, removing or rearranging products there updates the category pages.
 *
 * If Wix can't be reached, the last good copy is used, and before the first good copy
 * the catalog.json snapshot is used, so the shop never shows up empty.
 */
import { productsV3, readOnlyVariantsV3 } from '@wix/stores';
import { categories as wixCategories } from '@wix/categories';
import snapshot from './catalog.json';
import type { CategoryKey, Product, ProductOption, ProductVariant } from './products';

/** How long a fetched catalog is reused before asking Wix again */
const CACHE_MS = 60_000;

const BASE_FIELDS = ['PLAIN_DESCRIPTION', 'MEDIA_ITEMS_INFO', 'CURRENCY'] as const;
const PRODUCT_FIELDS = [...BASE_FIELDS, 'DIRECT_CATEGORIES_INFO'] as const;

/**
 * Which Wix category feeds which page, matched by name so Richie can rename categories a little
 * ("CMAX!", "DC Subwoofers"...) without breaking anything. "All Products" matches none of these.
 */
const CATEGORY_MATCHERS: [CategoryKey, RegExp][] = [
  ['cmax', /cmax/i],
  ['subwoofers', /subwoofer/i],
  ['amplifiers', /amplifier/i],
  ['speakers', /speaker/i],
];

/** Our category for each Wix category ID, or null if Wix couldn't be asked */
async function fetchCategoryKeys(): Promise<Map<string, CategoryKey> | null> {
  try {
    const res = await wixCategories.queryCategories({ treeReference: { appNamespace: '@wix/stores' } }).limit(100).find();
    const map = new Map<string, CategoryKey>();
    for (const c of res.items) {
      const match = CATEGORY_MATCHERS.find(([, re]) => re.test(c.name ?? ''));
      if (c._id && match) map.set(c._id, match[0]);
    }
    return map;
  } catch (error) {
    console.error('[wixCatalog] Could not load Wix categories, using the saved category lists.', error);
    return null;
  }
}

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

function mapProduct(p: NonNullable<WixProduct>, variants: WixVariant[], categoryKeys: Map<string, CategoryKey> | null): Product {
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

  /* Category and position come straight from Richie's Wix categories (Catalog > Categories).
     A product in none of the four shows on its own page but in no category list.
     If Wix's categories couldn't be loaded, the saved lists from the old site are used. */
  let category: CategoryKey | null = snap?.category ?? null;
  let order = snap?.order ?? 999;
  if (categoryKeys) {
    const direct = (p.directCategoriesInfo?.categories ?? []).find((c) => c._id && categoryKeys.has(c._id));
    category = direct ? categoryKeys.get(direct._id!)! : null;
    order = typeof direct?.index === 'number' ? direct.index : 500 + (snap?.order ?? 499);
  }

  return {
    id: p._id ?? undefined,
    variantId: singleVariant?._id ?? undefined,
    slug: p.slug ?? '',
    name: p.name ?? '',
    price,
    compareAtPrice: compare && compare > price ? compare : null,
    category,
    order,
    inStock: p.inventory?.availabilityStatus !== 'OUT_OF_STOCK',
    ribbon: p.ribbon?.name ?? null,
    images: (p.media?.itemsInfo?.items ?? []).map((m) => m._id ?? '').filter(Boolean),
    options,
    variants: mappedVariants,
    description: htmlToText(p.plainDescription ?? '') || snap?.description || '',
  };
}

async function fetchLive(): Promise<Product[]> {
  const [productsResult, variants, keys] = await Promise.all([
    productsV3
      .queryProducts({ fields: [...PRODUCT_FIELDS] })
      .limit(100)
      .find()
      .then((page) => ({ page, withCategories: true }))
      .catch(async (error) => {
        /* Never let category info take the shop down. Load products without it instead. */
        console.error('[wixCatalog] Product query with categories failed, retrying without them.', error);
        const page = await productsV3.queryProducts({ fields: [...BASE_FIELDS] }).limit(100).find();
        return { page, withCategories: false };
      }),
    fetchAllVariants(),
    fetchCategoryKeys(),
  ]);
  const productsPage = productsResult.page;
  const categoryKeys = productsResult.withCategories ? keys : null;

  const items = productsPage.items.filter((p) => p.visible !== false && p.slug);

  const variantsByProduct = new Map<string, WixVariant[]>();
  for (const v of variants) {
    const id = v.productData?.productId;
    if (!id) continue;
    if (!variantsByProduct.has(id)) variantsByProduct.set(id, []);
    variantsByProduct.get(id)!.push(v);
  }

  return items.map((p) => mapProduct(p, variantsByProduct.get(p._id ?? '') ?? [], categoryKeys));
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
