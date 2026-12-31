// Keep the two variants on the same four-second boundaries for native HLS.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { films } = require('../annual/archive-data/2026');
const root = path.resolve(__dirname, '../assets/annual/2026');

for (const { key } of films) {
  const dir = path.join(root, 'streams', key);
  const master = path.join(dir, 'index.m3u8');
  if (fs.existsSync(master)) continue;
  fs.mkdirSync(dir, { recursive: true });
  execFileSync(process.env.FFMPEG_PATH || 'ffmpeg', [
    '-hide_banner', '-loglevel', 'error', '-nostdin', '-y', '-i', path.join(root, key+'.mp4'),
    '-map', '0:v', '-map', '0:a', '-map', '0:v', '-map', '0:a',
    '-c:v', 'libx264', '-profile:v', 'high', '-level:v', '3.1', '-threads', '4',
    '-preset', 'fast', '-crf', '21', '-pix_fmt', 'yuv420p',
    '-colorspace', 'bt709', '-color_trc', 'bt709', '-color_primaries', 'bt709',
    '-g', '60', '-keyint_min', '60', '-sc_threshold', '0', '-flags', '+cgop',
    '-filter:v:0', 'scale=432:768:flags=lanczos', '-maxrate:v:0', '510k', '-bufsize:v:0', '760k',
    '-maxrate:v:1', '2400k', '-bufsize:v:1', '3400k',
    '-c:a', 'aac', '-b:a', '112k', '-ar', '48000',
    '-f', 'hls', '-hls_time', '4', '-hls_playlist_type', 'vod',
    '-hls_flags', 'independent_segments', '-hls_segment_type', 'fmp4',
    '-hls_fmp4_init_filename', 'init-%v.mp4', '-hls_segment_filename', '%v-%02d.m4s',
    '-var_stream_map', 'v:0,a:0,name:lite v:1,a:1,name:hd',
    '-master_pl_name', 'index.m3u8', '%v.m3u8'
  ], { cwd: dir, stdio: 'inherit' });
  const playlist = fs.readFileSync(master, 'utf8').trim();
  fs.writeFileSync(master, playlist.replaceAll('RESOLUTION=', 'FRAME-RATE=30.000,RESOLUTION=')+'\n');
}
