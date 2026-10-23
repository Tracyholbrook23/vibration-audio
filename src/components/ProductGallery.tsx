import { useState } from 'react';
import { productImage } from '../data/images';

interface Props {
  images: string[];
  alt: string;
  badge?: string | null;
  /** Matches the product card photo so it glides into place on page change */
  transitionName?: string;
}

export default function ProductGallery({ images, alt, badge, transitionName }: Props) {
  const [index, setIndex] = useState(0);
  const src = productImage;
  // Wix originals sit on white; multiply blends that white into the photo backdrop
  const blend = (id: string) => (productImage(id).startsWith('http') ? 'mix-blend-multiply' : '');

  return (
    <div>
      <div className="relative aspect-square bg-photo" style={transitionName ? { viewTransitionName: transitionName } : undefined}>
        {images[index] && (
          <img src={src(images[index], 1200)} alt={alt} className={`h-full w-full object-contain p-[6%] ${blend(images[index])}`} {...({ fetchpriority: 'high' } as Record<string, string>)} />
        )}
        {badge && <span className="absolute left-0 top-0 bg-volt px-3 py-2 text-[14px] font-semibold text-ink">{badge}</span>}
      </div>
      {images.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-6">
          {images.map((id, i) => (
            <button
              key={id}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === index}
              className={`aspect-square bg-photo p-1.5 transition ${i === index ? 'ring-2 ring-volt' : 'opacity-70 hover:opacity-100'}`}
            >
              <img src={src(id, 200)} alt="" className={`h-full w-full object-contain ${blend(id)}`} loading="lazy" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
