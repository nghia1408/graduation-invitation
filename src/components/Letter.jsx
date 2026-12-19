import { invitation } from '../data/invitation';
import { Reveal } from './Shared';

export default function Letter() {
  return <section id="letter" className="letter-section" aria-labelledby="letter-title"><Reveal className="letter-paper">
    <h2 id="letter-title" className="script">Đôi lời gửi gắm</h2>
    {invitation.letter.paragraphs.map((paragraph, index) => <Reveal delay={index * 0.05} key={paragraph}><p className="letter-paragraph">{paragraph}</p></Reveal>)}
    <Reveal className="letter-signature" effect="signature"><span className="script">{invitation.student.signature}</span></Reveal>
  </Reveal></section>;
}
