import { MapPin } from 'lucide-react';
import { useState } from 'react';
import { invitation } from '../data/invitation';
import { Photo, Reveal } from './Shared';

export default function Invitation({ guest }) {
  const [showMap, setShowMap] = useState(false);
  const [year, month, day] = invitation.event.date.split('-');
  const weekday = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', timeZone: 'UTC' }).format(new Date(`${invitation.event.date}T12:00:00Z`));
  return <section id="invitation" className="invitation" aria-labelledby="invitation-title">
    <Reveal className="invitation-card">
      <h2 id="invitation-title">THÂN MỜI</h2>
      <Reveal effect="signature" delay={0.15}><p className="script guest-name">{guest}</p></Reveal>
      <p className="event-time">{invitation.event.time}–{invitation.event.endTime}, {weekday}</p>
      <div className="date-layout"><span>THÁNG {month}</span><time dateTime={invitation.event.date}>{day}</time><span>NĂM {year}</span></div>
      <div className="venue"><p>Tại địa điểm:</p><h3>{invitation.event.venue}</h3><p className="venue-university">{invitation.university.name}</p><p className="address">{invitation.event.address}</p></div>
      <a className="directions-link" href={invitation.event.mapsUrl} target="_blank" rel="noopener noreferrer"><MapPin size={18} strokeWidth={1.4} /><span>XEM CHỈ ĐƯỜNG</span></a>
      {invitation.event.mapsEmbedUrl && <div className="venue-map">
        <button type="button" className="venue-map-toggle" aria-expanded={showMap} aria-controls="venue-map-frame" onClick={() => setShowMap((previous) => !previous)}>{showMap ? 'Ẩn bản đồ' : 'Xem bản đồ tại đây'}</button>
        {showMap && <iframe id="venue-map-frame" title="Bản đồ UTH · Cơ sở số 2 Võ Oanh" src={invitation.event.mapsEmbedUrl} width="600" height="300" loading="lazy" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" />}
      </div>}
    </Reveal>
    <Reveal className="invitation-group" effect="fade"><Photo photo={invitation.groupImage} /></Reveal>
  </section>;
}
