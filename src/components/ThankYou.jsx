import { useState } from 'react';
import { Share2 } from 'lucide-react';
import { invitation } from '../data/invitation';
import { Photo, Reveal } from './Shared';

export default function ThankYou() {
  const [message, setMessage] = useState('');
  const [manual, setManual] = useState(false);
  async function share() {
    try {
      if (navigator.share) await navigator.share({ title: invitation.seo.title, text: invitation.seo.description, url: window.location.href });
      else { await navigator.clipboard.writeText(window.location.href); setMessage('Đã sao chép đường link thiệp mời.'); }
    } catch (error) { if (error.name !== 'AbortError') { setManual(true); setMessage('Bạn có thể sao chép đường link bên dưới.'); } }
  }
  return <section id="thank-you" className="thank-you" aria-labelledby="thanks-title"><div className="thanks-photo"><Photo photo={invitation.thankYouImage} /><Reveal className="thanks-overlay" effect="signature"><h2 className="script" id="thanks-title">Thank you!</h2><p>{invitation.thankYou}</p></Reveal></div><footer><button onClick={share} className="share-button"><Share2 size={16} /> Chia sẻ thiệp mời</button>{message && <p className="share-status" role="status">{message}</p>}{manual && <input aria-label="Đường link thiệp mời" readOnly value={window.location.href} onFocus={(event) => event.target.select()} />}{invitation.isDemo && <small className="demo-note">Ảnh minh họa · Chờ cập nhật ảnh tốt nghiệp</small>}</footer></section>;
}
