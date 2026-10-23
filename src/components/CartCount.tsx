import { useEffect, useState } from 'react';
import { CART_EVENT, fetchCart } from '../lib/cart';

/* Number badge on the header cart icon. Reads the real Wix cart, then follows add/update/remove events. */
export default function CartCount() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let alive = true;
    fetchCart().then((cart) => alive && setCount(cart.itemCount));
    const onUpdate = (e: Event) => setCount((e as CustomEvent<number>).detail ?? 0);
    window.addEventListener(CART_EVENT, onUpdate);
    return () => {
      alive = false;
      window.removeEventListener(CART_EVENT, onUpdate);
    };
  }, []);

  if (!count) return null;
  return (
    <span className="absolute right-1 top-1.5 flex h-5 min-w-5 items-center justify-center bg-volt px-1 text-[12px] font-bold text-ink">
      {count > 99 ? '99+' : count}
      <span className="sr-only"> items in cart</span>
    </span>
  );
}
