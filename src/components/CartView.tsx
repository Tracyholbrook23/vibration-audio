import { useEffect, useState } from 'react';
import { checkoutUrl, fetchCart, removeLine, updateQuantity, type Cart } from '../lib/cart';

/* Cart page: the shopper's real Wix cart. Checkout hands off to Wix's own secure checkout page. */
export default function CartView() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [busyLine, setBusyLine] = useState<string | null>(null);
  const [checkingOut, setCheckingOut] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCart().then(setCart);
  }, []);

  async function run(lineItemId: string, action: () => Promise<Cart>) {
    setBusyLine(lineItemId);
    setError('');
    try {
      setCart(await action());
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setBusyLine(null);
    }
  }

  async function goToCheckout() {
    setCheckingOut(true);
    setError('');
    try {
      window.location.href = await checkoutUrl();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Checkout couldn't start. Please try again.");
      setCheckingOut(false);
    }
  }

  if (!cart) {
    return <p className="mt-10 text-[17px] text-silver">Loading your cart...</p>;
  }

  if (!cart.lines.length) {
    return (
      <div className="mt-6">
        <p className="max-w-xl text-[18px] leading-relaxed text-silver">Your cart is empty.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href="/cmax" className="btn-primary">Shop CMAX batteries</a>
          <a href="/shop" className="btn-secondary">Shop subwoofers</a>
        </div>
      </div>
    );
  }

  const blocked = cart.lines.some((l) => !l.available);

  return (
    <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
      <ul className="divide-y divide-line border-y border-line">
        {cart.lines.map((line) => {
          const busy = busyLine === line.lineItemId;
          return (
            <li key={line.lineItemId} className={`flex gap-4 py-6 sm:gap-6 ${busy ? 'opacity-60' : ''}`}>
              <a href={line.productUrl || '#'} className="block h-24 w-24 shrink-0 bg-photo sm:h-28 sm:w-28">
                {line.imageUrl && <img src={line.imageUrl} alt="" className="h-full w-full object-contain p-2 mix-blend-multiply" loading="lazy" />}
              </a>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
                  <a href={line.productUrl || '#'} className="text-[17px] font-semibold leading-snug hover:text-volt">
                    {line.name}
                  </a>
                  <p className="text-[17px] font-semibold">{line.linePrice}</p>
                </div>
                {line.details.map((d) => (
                  <p key={d} className="mt-1 text-[15px] text-silver">{d}</p>
                ))}
                {!line.available && <p className="mt-1 text-[15px] text-silver">No longer available. Please remove it to check out.</p>}
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <div className="inline-flex border border-line">
                    <button
                      type="button"
                      className="h-11 w-11 text-xl transition-colors hover:text-volt disabled:text-dim"
                      disabled={busy || line.quantity <= 1}
                      onClick={() => run(line.lineItemId, () => updateQuantity(line.lineItemId, line.quantity - 1))}
                      aria-label={`Decrease quantity of ${line.name}`}
                    >
                      &minus;
                    </button>
                    <span className="flex h-11 w-11 items-center justify-center border-x border-line" aria-live="polite">{line.quantity}</span>
                    <button
                      type="button"
                      className="h-11 w-11 text-xl transition-colors hover:text-volt disabled:text-dim"
                      disabled={busy}
                      onClick={() => run(line.lineItemId, () => updateQuantity(line.lineItemId, line.quantity + 1))}
                      aria-label={`Increase quantity of ${line.name}`}
                    >
                      +
                    </button>
                  </div>
                  <button
                    type="button"
                    className="text-[15px] text-silver underline underline-offset-4 transition-colors hover:text-volt"
                    disabled={busy}
                    onClick={() => run(line.lineItemId, () => removeLine(line.lineItemId))}
                  >
                    Remove
                  </button>
                  {line.quantity > 1 && <span className="text-[14px] text-dim">{line.unitPrice} each</span>}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="h-fit border border-line bg-panel p-6 lg:sticky lg:top-28">
        <h2 className="text-[20px] font-semibold">Order summary</h2>
        <div className="mt-5 flex items-baseline justify-between text-[17px]">
          <span className="text-silver">Subtotal ({cart.itemCount} {cart.itemCount === 1 ? 'item' : 'items'})</span>
          <span className="font-semibold">{cart.subtotal}</span>
        </div>
        <p className="mt-3 text-[14px] leading-relaxed text-dim">Shipping and any discounts are calculated at checkout.</p>
        <button
          type="button"
          onClick={goToCheckout}
          disabled={checkingOut || blocked}
          className="btn-primary mt-6 w-full !min-h-[56px] !text-[17px] disabled:cursor-not-allowed disabled:bg-panel-2 disabled:text-dim"
        >
          {checkingOut ? 'Opening secure checkout...' : 'Checkout'}
        </button>
        <p className="mt-3 text-center text-[14px] text-dim">Secure checkout. Cards, Apple Pay, PayPal, Affirm and more.</p>
        {error && <p className="mt-4 text-[15px] text-paper" role="alert">{error}</p>}
      </aside>
    </div>
  );
}
