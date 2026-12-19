import { invitation } from '../data/invitation';
import { Photo, Reveal, SectionHeading } from './Shared';

export default function Memories() {
  const filmPhotos = invitation.filmPhotos || invitation.photos.slice(1);
  return <section id="memories" className="memories" aria-labelledby="memories-title">
    <div className="memory-heading paper-edge"><Reveal effect="signature"><SectionHeading title="Thanh xuân" subtitle="Của chúng mình" id="memories-title" /></Reveal></div>
    <div className="memory-collage">
      <div className="film-strip">
        <div className="film-track">
          {[0, 1].map((copy) => <div className="film-sequence" key={copy} aria-hidden={copy === 1 ? true : undefined}>
            {filmPhotos.map((photo, index) => <Photo key={`${photo.src}-${index}`} photo={photo} loading="eager" alt={copy === 1 ? '' : photo.alt} />)}
          </div>)}
        </div>
      </div>
      <Reveal className="memory-large" effect="right"><Photo photo={invitation.memoryPortrait} /></Reveal>
    </div>
    <div className="memory-bottom paper-edge" aria-hidden="true" />
  </section>;
}
