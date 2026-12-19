import { useRef, useState } from 'react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { A11y, Keyboard } from 'swiper/modules';
import { useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import 'swiper/css';
import { invitation } from '../data/invitation';
import { Photo, Reveal, SectionHeading } from './Shared';

export default function Album() {
  const swiper = useRef(null);
  const [active, setActive] = useState(0);
  const reduced = useReducedMotion();
  return <section id="album" className="album-section section-pad" aria-labelledby="album-title"><Reveal>
    <Reveal effect="signature"><SectionHeading title="The Album" id="album-title" /></Reveal>
    <div className="album-stage"><Swiper modules={[A11y, Keyboard]} keyboard={{ enabled: true, onlyInViewport: true }} a11y={{ prevSlideMessage: 'Ảnh trước', nextSlideMessage: 'Ảnh sau' }} speed={reduced ? 0 : 550} spaceBetween={16} onSwiper={(instance) => { swiper.current = instance; }} onSlideChange={(instance) => setActive(instance.activeIndex)}>{invitation.photos.map((photo) => <SwiperSlide key={photo.src}><Photo photo={photo} className="album-image" /></SwiperSlide>)}</Swiper><div className="album-navigation"><button className="icon-button" aria-label="Trang album trước" disabled={active === 0} onClick={() => swiper.current?.slidePrev()}><ChevronLeft size={20} /></button><span>{String(active + 1).padStart(2, '0')} <i>/ {String(invitation.photos.length).padStart(2, '0')}</i></span><button className="icon-button" aria-label="Trang album sau" disabled={active === invitation.photos.length - 1} onClick={() => swiper.current?.slideNext()}><ChevronRight size={20} /></button></div></div>
    <div className="album-thumbnails" aria-label="Chọn ảnh album">{invitation.photos.map((photo, index) => <button aria-label={`Xem ảnh album ${index + 1}`} aria-pressed={active === index} className={active === index ? 'active' : ''} onClick={() => swiper.current?.slideTo(index)} key={photo.src}><Photo photo={photo} /></button>)}</div>
    <p className="sr-only" aria-live="polite">{invitation.photos[active].caption}</p>
  </Reveal></section>;
}
