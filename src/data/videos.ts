/**
 * Richie's YouTube videos shown on the site (youtube.com/@RichieFinnell).
 * To add one: copy the 11-character id from the video link (watch?v=XXXXXXXXXXX or /shorts/XXXXXXXXXXX).
 */
export interface Video {
  id: string;
  title: string;
  length: string;
  vertical?: boolean; // YouTube Shorts are vertical
}

export const videos: Video[] = [
  { id: 'P0wQGVh3Q2Y', title: '90AH CMAX barely drops voltage at 20,000 watts', length: '3:09' },
  { id: 'JLcinKdwymA', title: 'Vibration Audio\'s first video: $50,000 car audio builds', length: '6:59' },
  { id: 'Bm4YFfQ3bho', title: 'Vibration Audio wrecks everything', length: '0:20' },
];
