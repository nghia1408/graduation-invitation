import { Music2, VolumeX } from 'lucide-react';
import { invitation } from '../data/invitation';

export default function MusicPlayer({ player, visible }) {
  const { audio, playing, setPlaying, error, pending, toggle, reportError } = player;
  return <>
    <audio ref={audio} src={invitation.music.src} preload="none" loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={reportError} />
    {visible && <div className="music-control">
      <button className={`music-toggle ${playing ? 'playing' : ''}`} onClick={toggle} disabled={pending} aria-label={playing ? 'Tắt nhạc nền' : 'Bật nhạc nền'} aria-pressed={playing} title={invitation.music.title}>{playing ? <Music2 size={19} /> : <VolumeX size={19} />}<span className="music-waves" aria-hidden="true"><i /><i /><i /></span></button>
      {error && <p className="music-error" role="status">{error}</p>}
    </div>}
  </>;
}
