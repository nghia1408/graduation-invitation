import { invitation } from '../data/invitation';
import { Photo, Reveal } from './Shared';

export default function Gallery() {
  const layout = invitation.galleryPhotos || invitation.photos.slice(0, 6);
  return <section id="gallery" className="gallery-section" aria-label="Ảnh kỷ niệm tốt nghiệp">
    <div className="gallery-grid">{layout.map((photo, index) => <Reveal className={`gallery-item gallery-item-${index}`} effect="fade" delay={index % 2 * 0.12} key={`${photo.src}-${index}`}><Photo photo={photo} /></Reveal>)}</div>
  </section>;
}
