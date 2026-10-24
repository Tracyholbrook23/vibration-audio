/**
 * Studio videos, hosted in Richie's Wix Media (Site Files).
 *
 * They are served from Wix's video CDN instead of /public/video because the site host
 * doesn't support partial downloads, and iPhone Safari won't play an MP4 without them.
 * Wix keeps several sizes of each upload. Phones get 480p (about half the size), bigger screens 720p.
 *
 * To swap a video: upload it in Wix Media, click it, then File Info > Copy URL.
 * The ID is the part after "/video/" and before the next "/", for example b35ccb_a05e1b4ab1f247a1bd85366304c5072e.
 */
const WIX_VIDEO_IDS: Record<string, string> = {
  'hero-45ah': 'b35ccb_a05e1b4ab1f247a1bd85366304c5072e',
  sub: 'b35ccb_d012e8ed8bcc4c5eb406f860765ead3c',
  amp: 'b35ccb_f5f397fe717d4321a53cf8eb12424ec0',
  'cmax-90ah': 'b35ccb_647f0511c2d94bf4a3cab5a2f839e09c',
  speaker: 'b35ccb_dbbc17a76eca4bc292d1b74d33035dc7',
};

const wixVideo = (id: string, quality: '480p' | '720p') => `https://video.wixstatic.com/video/${id}/${quality}/mp4/file.mp4`;

/** Phone and desktop URLs for a studio video, falling back to the local copy if it isn't in Wix Media yet */
export function cineVideo(name: string): { mobile: string; desktop: string } {
  const id = WIX_VIDEO_IDS[name];
  if (!id) return { mobile: `/video/${name}.mp4`, desktop: `/video/${name}.mp4` };
  return { mobile: wixVideo(id, '480p'), desktop: wixVideo(id, '720p') };
}
