import { invitation } from '../data/invitation';
import { Photo, Reveal } from './Shared';

export default function Hero() {
  return <section id="home" className="hero silk" aria-labelledby="hero-title">
    <div className="ribbon" aria-hidden="true"><span>{invitation.student.fullName}</span><small>{invitation.student.major}</small><i>{invitation.student.classYears}</i></div>
    <div className="hero-heading">
      <Reveal className="university" effect="fade"><img src={invitation.university.logo} alt={`Logo UTH · ${invitation.university.name}`} width="80" height="60" /><div><h2 aria-label={invitation.university.name}>{invitation.university.coverName || invitation.university.name}</h2><small>{invitation.university.englishName}</small></div></Reveal>
      <Reveal delay={0.15}><h1 id="hero-title">GRADUATION<span className="script">Ceremony</span></h1></Reveal>
    </div>
    <Reveal className="hero-portrait" effect="fade" delay={0.3}><Photo photo={invitation.heroImage} eager /><Reveal className="portrait-caption" effect="signature" delay={0.65}><p className="script">{invitation.student.signature}</p></Reveal></Reveal>
    <Reveal className="hero-ending" delay={0.25}><p>EVERY END IS<br />A NEW BEGINNING.</p></Reveal>
  </section>;
}
