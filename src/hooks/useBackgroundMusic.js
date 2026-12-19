import { useRef, useState } from 'react';

export function useBackgroundMusic() {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  function reportError() {
    const code = audio.current?.error?.code;
    setPlaying(false);
    setPending(false);
    setError(code === 3 ? 'File nhạc chưa đọc được. Bạn kiểm tra lại file MP3 nhé.' : 'Chưa tải được nhạc nền. Bạn vẫn có thể xem thiệp và thử bật nhạc lại.');
  }
  async function play() {
    if (!audio.current || pending) return;
    setError('');
    setPending(true);
    try {
      audio.current.volume = 0.35;
      if (audio.current.error) audio.current.load();
      // Called directly by the opening button to retain the user gesture on mobile.
      await audio.current.play();
    } catch (error) {
      setError(error.name === 'NotAllowedError' ? 'Bạn chạm nút nhạc để bật âm thanh nhé.' : 'Chưa phát được nhạc nền. Bạn vẫn có thể xem thiệp và thử bật nhạc lại.');
    } finally { setPending(false); }
  }
  function toggle() {
    if (!audio.current || pending) return;
    if (!audio.current.paused) audio.current.pause();
    else void play();
  }
  return { audio, playing, setPlaying, error, pending, play, toggle, reportError };
}
