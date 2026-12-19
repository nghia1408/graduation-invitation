import { invitation } from '../data/invitation';

export default function Opening({ onOpen, reducedMotion }) {
  return <div className="opening silk">
    <p className="opening-label">THIỆP MỜI LỄ TỐT NGHIỆP</p>
    <h1 className="script">{invitation.student.signature}</h1>
    <p className="opening-message">Một ngày đặc biệt,<br />mong có bạn cùng chung vui.</p>
    <button className="button button-navy opening-button" onClick={onOpen}>Mở thiệp</button>
    <p className="opening-hint">{reducedMotion ? 'Chạm để mở thiệp cùng âm nhạc.' : 'Chạm để nghe nhạc và xem thiệp tự cuộn chậm.'}</p>
  </div>;
}
