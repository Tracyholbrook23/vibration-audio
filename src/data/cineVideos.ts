/**
 * Studio videos, hosted in Richie's Wix Media (Site Files).
 *
 * They are served from Wix's video CDN instead of /public/video because the site host
 * doesn't support partial downloads, and iPhone Safari won't play an MP4 without them.
 * To swap a video: upload it in Wix Media, click it, then File Info > Copy URL, and paste here.
 */
const WIX_VIDEOS: Record<string, string> = {
  'hero-45ah': 'https://video.wixstatic.com/video/b35ccb_a05e1b4ab1f247a1bd85366304c5072e/720p/mp4/file.mp4',
  sub: 'https://video.wixstatic.com/video/b35ccb_d012e8ed8bcc4c5eb406f860765ead3c/720p/mp4/file.mp4',
  amp: 'https://video.wixstatic.com/video/b35ccb_f5f397fe717d4321a53cf8eb12424ec0/720p/mp4/file.mp4',
  'cmax-90ah': 'https://video.wixstatic.com/video/b35ccb_647f0511c2d94bf4a3cab5a2f839e09c/720p/mp4/file.mp4',
  speaker: 'https://video.wixstatic.com/video/b35ccb_dbbc17a76eca4bc292d1b74d33035dc7/720p/mp4/file.mp4',
};

/** URL for a studio video by name, falling back to the local copy if it isn't in Wix Media yet */
export const cineVideo = (name: string) => WIX_VIDEOS[name] ?? `/video/${name}.mp4`;
