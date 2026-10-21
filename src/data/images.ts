import { cleanedImages } from './cleanedImages';

/** Wix image CDN, resized */
export const wixImage = (id: string, size = 800) =>
  `https://static.wixstatic.com/media/${id}/v1/fit/w_${size},h_${size},q_85/${id}`;

/**
 * Product photo for display. Uses the local background-removed cutout when we
 * have one, otherwise falls back to the Wix CDN image.
 */
export const productImage = (id: string, size = 800) => {
  const stem = id.split('~')[0].split('.')[0];
  if (!cleanedImages.has(stem)) return wixImage(id, size);
  // 560px version for cards, search and thumbnails; full 1000px for the product gallery
  return size <= 600 ? `/images/products/${stem}-560.webp` : `/images/products/${stem}.webp`;
};
