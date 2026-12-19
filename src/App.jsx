import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { MotionConfig, useReducedMotion } from 'framer-motion';
import Hero from './components/Hero';
import Invitation from './components/Invitation';
import Memories from './components/Memories';
import Letter from './components/Letter';
import Gallery from './components/Gallery';
import Album from './components/Album';
import RSVP from './components/RSVP';
import ThankYou from './components/ThankYou';
import MusicPlayer from './components/MusicPlayer';
import { useGuest } from './hooks/useGuest';
import Opening from './components/Opening';
import Confetti from './components/Confetti';
import { useBackgroundMusic } from './hooks/useBackgroundMusic';
import { useAutoScroll } from './hooks/useAutoScroll';
import { invitation } from './data/invitation';

export default function App() {
  const guest = useGuest();
  const [opened, setOpened] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const main = useRef(null);
  const music = useBackgroundMusic();
  const scrolling = useAutoScroll(invitation.playback);
  const reduced = useReducedMotion();
  const { pause } = scrolling;
  useEffect(() => { if (reduced) { pause(); setCelebrating(false); } }, [reduced, pause]);
  useEffect(() => {
    if (!celebrating) return;
    const timeout = window.setTimeout(() => setCelebrating(false), 3000);
    return () => window.clearTimeout(timeout);
  }, [celebrating]);
  useLayoutEffect(() => { if (opened) main.current?.focus({ preventScroll: true }); }, [opened]);

  function open() {
    void music.play();
    window.scrollTo({ top: 0, behavior: 'instant' });
    setOpened(true);
    setCelebrating(!reduced);
    if (!reduced) scrolling.start();
  }

  return <MotionConfig reducedMotion="user">
    {opened ? <>
      <a className="skip-link" href="#invitation">Đến lời mời</a>
      <main ref={main} tabIndex={-1} className="invitation-book"><Hero /><Invitation guest={guest} /><Memories /><Letter /><Gallery /><Album /><RSVP guest={guest} /><ThankYou /></main>
    </> : <Opening onOpen={open} reducedMotion={reduced} />}
    <MusicPlayer player={music} visible={opened} />
    {celebrating && !reduced && <Confetti />}
  </MotionConfig>;
}
