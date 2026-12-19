import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CalendarDays, GraduationCap, Heart, MapPin, X } from 'lucide-react';
import { invitation } from '../data/invitation';

const messages = {
  yes: { eyebrow: 'Một lời hẹn thật đẹp', title: 'Hẹn gặp bạn tại lễ tốt nghiệp!', text: 'Thật vui vì ngày đặc biệt này sẽ có bạn. Mình cùng gặp nhau, chụp một tấm hình và lưu thêm một kỷ niệm đẹp nhé!', button: 'Hẹn gặp bạn nhé' },
  maybe: { eyebrow: 'Dành bạn một lời hẹn', title: 'Mong sẽ được gặp bạn', text: 'Cảm ơn bạn đã hồi đáp. Nếu sắp xếp được, ghé chung vui cùng mình nhé. Sự có mặt của bạn sẽ khiến ngày này thêm trọn vẹn.', button: 'Mình biết rồi' },
  no: { eyebrow: 'Dù ở đâu, vẫn thương', title: 'Cảm ơn bạn đã hồi đáp', text: 'Tiếc vì lần này mình chưa thể gặp nhau. Cảm ơn bạn đã dành sự quan tâm cho ngày đặc biệt của mình. Hẹn bạn vào một dịp thật gần nhé!', button: 'Gửi bạn một cái ôm' },
  wish: { eyebrow: 'Một lời chúc, một kỷ niệm', title: 'Đã nhận được lời thương', text: 'Cảm ơn lời chúc bạn dành cho mình. Mình sẽ giữ lại những lời thương này như một phần thật đẹp của ngày tốt nghiệp.', button: 'Tiếp tục xem thiệp' },
};

export default function RSVPConfirmation({ response, onDismiss, returnFocus }) {
  const dialog = useRef(null);
  const copy = messages[response.attendance] || messages.wish;
  useEffect(() => {
    const element = dialog.current;
    const previousFocus = returnFocus.current || document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    element.showModal();
    return () => {
      element.close();
      document.body.style.overflow = previousOverflow;
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus({ preventScroll: true });
    };
  }, [returnFocus]);

  return createPortal(<dialog ref={dialog} className="rsvp-confirmation" aria-labelledby="confirmation-title" aria-describedby="confirmation-description"
    onKeyDown={(event) => {
      if (event.key !== 'Tab') return;
      const buttons = event.currentTarget.querySelectorAll('button:not(:disabled)');
      const first = buttons[0];
      const last = buttons[buttons.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    }}
    onCancel={(event) => { event.preventDefault(); onDismiss(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onDismiss(); }}>
    <div className="confirmation-card">
      <button type="button" className="confirmation-close" aria-label="Đóng lời cảm ơn" onClick={onDismiss}><X size={20} /></button>
      <div className="confirmation-emblem" aria-hidden="true">{response.attendance === 'yes' ? <GraduationCap size={38} strokeWidth={1.2} /> : <Heart size={32} strokeWidth={1.2} />}</div>
      <p className="confirmation-eyebrow">{copy.eyebrow}</p>
      <h2 id="confirmation-title">{copy.title}</h2>
      <p className="confirmation-guest">Gửi {response.name},</p>
      <p id="confirmation-description">{copy.text}</p>
      {response.attendance === 'yes' && <div className="confirmation-event">
        <p><CalendarDays size={17} aria-hidden="true" /><span>{invitation.event.time}–{invitation.event.endTime} · {new Date(`${invitation.event.date}T12:00:00`).toLocaleDateString('vi-VN')}</span></p>
        <p><MapPin size={17} aria-hidden="true" /><span>{invitation.event.venue}</span></p>
      </div>}
      <button type="button" className="button button-navy confirmation-done" onClick={onDismiss}>{copy.button}<Heart size={15} aria-hidden="true" /></button>
      <p className="confirmation-signoff">Với tất cả yêu thương.</p>
    </div>
  </dialog>, document.body);
}
