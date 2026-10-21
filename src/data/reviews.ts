/**
 * Real customer reviews, copied word for word from the Facebook recommendations
 * Vibration Audio already shows on vibrationaudio.net. Do not edit the wording.
 * Names are shortened to first name + last initial. Have Richie approve before launch.
 */
export interface Review {
  name: string;
  date: string;
  text: string;
  photo?: string;
  photoAlt?: string;
}

export const reviews: Review[] = [
  {
    name: 'Heath L.',
    date: 'June 2023',
    text: "Our shop has ordered over $20,000 of lithium this year alone from richie, and there's a reason I don't go to anyone else! best in the business. customer service is outstanding and KNOWLEDGE of the product is impeccable and always takes care of us. Wouldnt hesitate to spend another $20k with Vibration Audio knowing ill be taken care of",
    photo: '/images/reviews/heath-build.webp',
    photoAlt: "Customer build with multiple CMAX banks and DC Audio amplifiers",
  },
  {
    name: 'Will G.',
    date: 'June 2023',
    text: "Vibration audio cmax is the real deal! I run 2 45ah banks and my voltage is always solid! Richie always takes care of me if I need something in a hurry. And if he doesn't have what I need he will get ASAP! No better source for your cmax needs than right here!",
    photo: '/images/reviews/will-build.webp',
    photoAlt: 'Customer subwoofer build in a red vehicle',
  },
  {
    name: 'Willard J.',
    date: 'June 2024',
    text: "Great batteries and a very knowledgeable owner. Plus, the fastest shipping you'll find. I'm a multiple repeat customer of Vibration Audio.",
  },
  {
    name: 'Adam R.',
    date: 'June 2024',
    text: "Best bang for your buck when you're looking to get a cmaxx lithium battery I've had nothing but success with the battery that I have purchased from vibration audio, some of the best customer service as well will be always shopping here for my lithium battery needs!",
  },
  {
    name: 'Cody F.',
    date: 'December 2023',
    text: "10/10 would recommend. If you're going lithium and not buying from vibration audio then you're doing doing it wrong. Solid prices, solid customer support and fast AF shipping times. He posted this EH5 bank and it was at my door in less than 48hours. Packaged like a tank and built to preform. Needing something smaller? I also have the blitz 5k and it supports a smaller system flawlessly as well. Vibration audio will with out a doubt continue getting my business.",
  },
  {
    name: 'Jeffrey H.',
    date: 'November 2023',
    text: 'Great seller, knows his stuff and is willing to go the extra mile with his customers. These batteries are beasts.',
  },
];
