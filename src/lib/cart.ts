/**
 * Cart and checkout on Richie's real Wix store (Wix eCom Cart V2).
 *
 * Adapted from Wix's verified headless storefront template. On a Wix-hosted Astro site,
 * SDK calls are signed in automatically in the browser, so these run straight from the
 * React islands. The visitor's cart lives with Wix, so it survives page loads.
 *
 * Checkout is Wix's own hosted checkout page, so Wix Payments, PayPal, Affirm, Klarna,
 * shipping rules and order emails all work exactly as they do on the current site.
 */
import { currentCartV2 } from '@wix/ecom';
import { redirects } from '@wix/redirects';
import { productsV3 } from '@wix/stores';
import { productImage } from '../data/images';

/** Public app ID of the Wix Stores catalog, required in every cart line */
const WIX_STORES_APP_ID = '215238eb-22a5-4c36-9e7b-e7c08025e04e';

/** Fired on window whenever the cart changes, so the header count can update */
export const CART_EVENT = 'va:cart-updated';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Raw = any;

export interface CartLine {
  lineItemId: string;
  productId: string;
  name: string;
  quantity: number;
  unitPrice: string;
  linePrice: string;
  imageUrl: string;
  productUrl: string;
  details: string[];
  available: boolean;
}

export interface Cart {
  lines: CartLine[];
  itemCount: number;
  subtotal: string;
}

const EMPTY_CART: Cart = { lines: [], itemCount: 0, subtotal: '' };

const textOf = (t: Raw) => (typeof t === 'string' ? t : t?.translated ?? t?.original ?? '');
const idOf = (raw: Raw) => raw?._id ?? raw?.id ?? '';

function money(m: Raw, currency: string) {
  const value = m?.convertedAmount ?? m?.amount;
  if (value == null || value === '') return '';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: currency || 'USD' }).format(Number(value));
}

/* Buyer-friendly wording for the errors Wix's own storefront maps */
const ERRORS: Record<string, string> = {
  ITEM_NOT_FOUND_IN_CATALOG: 'This item is no longer available.',
  INSUFFICIENT_INVENTORY: 'This item is now out of stock.',
};

function friendly(err: unknown, fallback = 'Something went wrong with your cart. Please try again.') {
  const e = err as Raw;
  const code = e?.details?.applicationError?.code ?? e?.code;
  if (typeof code === 'string' && ERRORS[code]) return ERRORS[code];
  return err instanceof Error && err.message ? err.message : fallback;
}

/* Wix's cart doesn't return line images, so they're looked up from the catalog once per session */
const imageCache = new Map<string, string>();
async function fillImages(cart: Cart) {
  const missing = [...new Set(cart.lines.filter((l) => !imageCache.has(l.productId)).map((l) => l.productId))];
  if (missing.length) {
    try {
      const res = await productsV3.queryProducts().in('_id', missing).find();
      for (const p of res.items as Raw[]) {
        const mediaId = p.media?.main?._id;
        imageCache.set(idOf(p), mediaId ? productImage(mediaId, 300) : '');
      }
    } catch {
      /* images are a nice extra, the cart is still correct without them */
    }
  }
  for (const line of cart.lines) line.imageUrl = imageCache.get(line.productId) ?? '';
}

async function toCart(raw: Raw | null): Promise<Cart> {
  if (!raw?.lineItems?.length) return EMPTY_CART;
  const currency = raw.customerInfo?.currencyCode ?? raw.businessInfo?.currencyCode ?? 'USD';
  const lines: CartLine[] = (raw.lineItems as Raw[]).map((l) => {
    const url = l.attributes?.url;
    return {
      lineItemId: idOf(l),
      productId: l.source?.catalogReference?.catalogItemId ?? '',
      name: textOf(l.name),
      quantity: l.quantityInfo?.confirmedQuantity ?? 0,
      unitPrice: money(l.pricing?.unitPrice, currency),
      linePrice: money(l.pricing?.totalPrice, currency),
      imageUrl: '',
      productUrl: typeof url === 'string' ? url : url?.url ?? '',
      details: ((l.attributes?.descriptionLines ?? []) as Raw[])
        .map((d) => {
          const label = textOf(d.name);
          const value = textOf(d.plainText) || textOf(d.colorInfo);
          return label && value ? `${label}: ${value}` : value || label;
        })
        .filter(Boolean),
      available: !l.status || l.status === 'IN_STOCK',
    };
  });

  /* Subtotal comes from Wix's own estimate, never added up by hand */
  let subtotal = '';
  try {
    const estimate: Raw = await currentCartV2.estimateCurrentCart({ calculateTax: false, calculateAdditionalFees: true });
    subtotal = money(estimate?.summary?.priceSummary?.subtotal, currency);
  } catch {
    subtotal = '';
  }

  const cart: Cart = { lines, itemCount: lines.reduce((n, l) => n + l.quantity, 0), subtotal };
  await fillImages(cart);
  return cart;
}

function announce(cart: Cart) {
  if (typeof window !== 'undefined') window.dispatchEvent(new CustomEvent(CART_EVENT, { detail: cart.itemCount }));
  return cart;
}

/** The visitor's current cart. An empty cart, not an error, when there isn't one yet. */
export async function fetchCart(): Promise<Cart> {
  try {
    const { cart } = await currentCartV2.getCurrentCart();
    return toCart(cart);
  } catch {
    return EMPTY_CART;
  }
}

/**
 * Add a product. Products with options must pass the chosen variant's ID.
 * Wix can accept the request but refuse the line (for example out of stock), so the result is checked.
 */
export async function addToCart(productId: string, variantId: string | undefined, quantity: number): Promise<Cart> {
  try {
    const { cart } = await currentCartV2.addLineItemsToCurrentCart({
      catalogItems: [
        {
          quantity,
          catalogReference: {
            catalogItemId: productId,
            appId: WIX_STORES_APP_ID,
            ...(variantId ? { options: { variantId } } : {}),
          },
        },
      ],
    });
    const line = ((cart as Raw)?.lineItems ?? []).find(
      (l: Raw) =>
        l.source?.catalogReference?.catalogItemId === productId &&
        (!variantId || l.source?.catalogReference?.options?.variantId === variantId),
    );
    if (!line || line.quantityInfo?.confirmedQuantity === 0) throw new Error("This item couldn't be added. Please try again.");
    if (line.status && line.status !== 'IN_STOCK') throw new Error("This item isn't available right now.");
    return announce(await toCart(cart));
  } catch (err) {
    throw new Error(friendly(err));
  }
}

/** Change how many of a line are in the cart */
export async function updateQuantity(lineItemId: string, quantity: number): Promise<Cart> {
  try {
    const { cart } = await currentCartV2.updateLineItemsInCurrentCart({
      lineItems: [{ lineItemId, quantity: { newQuantity: quantity } }],
    });
    return announce(await toCart(cart));
  } catch (err) {
    throw new Error(friendly(err));
  }
}

/** Take a line out of the cart */
export async function removeLine(lineItemId: string): Promise<Cart> {
  try {
    const { cart } = await currentCartV2.removeLineItemsFromCurrentCart([lineItemId]);
    return announce(await toCart(cart));
  } catch (err) {
    throw new Error(friendly(err));
  }
}

/**
 * Start Wix's hosted checkout and return the URL to send the shopper to.
 * The cart's ID is the checkout ID. After paying, Wix sends them back to this site.
 */
export async function checkoutUrl(): Promise<string> {
  const { cart } = await currentCartV2.getCurrentCart();
  const raw = cart as Raw;
  const lines: Raw[] = raw?.lineItems ?? [];
  if (!lines.length) throw new Error('Your cart is empty.');
  const unavailable = lines.filter((l) => l.status && l.status !== 'IN_STOCK');
  if (unavailable.length) {
    throw new Error(`Some items are no longer available: ${unavailable.map((l) => textOf(l.name)).join(', ')}.`);
  }
  const origin = window.location.origin;
  const session = await redirects.createRedirectSession({
    ecomCheckout: { checkoutId: idOf(raw) },
    callbacks: { postFlowUrl: `${origin}/`, thankYouPageUrl: `${origin}/` },
  });
  const url = session?.redirectSession?.fullUrl;
  if (!url) throw new Error("Checkout couldn't start. Please try again.");
  return url;
}
