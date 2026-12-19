import { useRef, useState } from 'react';
import { ChevronDown, Lightbulb } from 'lucide-react';
import { invitation } from '../data/invitation';
import { attendanceOptions, loadRSVP, saveRSVP, validateRSVP } from '../utils/rsvp';
import { Reveal } from './Shared';
import Wishes from './Wishes';
import RSVPConfirmation from './RSVPConfirmation';

const suggestions = [
  'Chúc mừng Ngân tốt nghiệp! Chúc bạn luôn tự tin và rực rỡ trên hành trình mới nhé. 🎓',
  'Khép lại một chặng đường thật đẹp, mở ra những ước mơ mới. Chúc Ngân luôn hạnh phúc và thành công! 💐',
  'Hẹn gặp Ngân trong ngày đặc biệt! Mình cùng chụp thật nhiều ảnh và lưu lại những kỷ niệm đẹp nhé. ♡',
];

export default function RSVP({ guest }) {
  const [values, setValues] = useState(() => {
    let saved = null;
    try { saved = loadRSVP(); } catch { /* Storage may be unavailable. */ }
    const personalized = guest !== invitation.defaultGuest;
    return saved && (!personalized || saved.name === guest) ? { ...saved, publishMessage: saved.publishMessage === true } : { name: personalized ? guest : '', message: '', attendance: '', publishMessage: true };
  });
  const [errors, setErrors] = useState({});
  const [status, setStatus] = useState(null);
  const [saving, setSaving] = useState(false);
  const submission = useRef(null);
  const submitButton = useRef(null);
  const [wishesVersion, setWishesVersion] = useState(0);
  const [confirmation, setConfirmation] = useState(null);
  function addSuggestion(text, event) {
    const message = values.message.trim() ? `${values.message.trim()}\n${text}` : text;
    if (message.length > 1000) { setErrors((previous) => ({ ...previous, message: 'Lời nhắn tối đa 1.000 ký tự.' })); return; }
    setValues((previous) => ({ ...previous, message }));
    setErrors((previous) => ({ ...previous, message: null }));
    setStatus(null);
    event.currentTarget.closest('details').open = false;
    document.getElementById('rsvp-message')?.focus();
  }
  function update(event) { const { name, type, checked, value } = event.target; setValues((previous) => ({ ...previous, [name]: type === 'checkbox' ? checked : value })); setErrors((previous) => ({ ...previous, [name]: null })); setStatus(null); }
  async function submit(event) {
    event.preventDefault();
    if (saving) return;
    const nextErrors = validateRSVP(values); setErrors(nextErrors); setStatus(null);
    if (Object.keys(nextErrors).length) { document.getElementById(`rsvp-${Object.keys(nextErrors)[0]}`)?.focus(); return; }
    setSaving(true);
    try {
      const payload = JSON.stringify([values.name.trim(), values.message.trim(), values.attendance, values.publishMessage]);
      if (submission.current?.payload !== payload) submission.current = { payload, id: crypto.randomUUID() };
      const saved = await saveRSVP(values, { submissionId: submission.current.id });
      setConfirmation(saved);
      setWishesVersion((previous) => previous + 1);
    }
    catch (error) { setStatus({ success: false, text: error.message }); }
    finally { setSaving(false); }
  }
  return <section id="rsvp" className="rsvp-section" aria-labelledby="rsvp-title"><Reveal>
    <h2 id="rsvp-title" className="rsvp-heading">Gửi lời chúc</h2><p className="rsvp-intro">Một lời chúc nhỏ, một kỷ niệm thật đẹp.</p>
    <form noValidate onSubmit={submit} className="rsvp-form">
      <div><label className="sr-only" htmlFor="rsvp-name">Tên của bạn</label><input id="rsvp-name" name="name" autoComplete="name" placeholder="Tên của bạn" value={values.name} onChange={update} maxLength={100} required aria-invalid={!!errors.name} aria-describedby={errors.name ? 'name-error' : undefined} />{errors.name && <p className="field-error" id="name-error">{errors.name}</p>}</div>
      <div><label className="sr-only" htmlFor="rsvp-message">Lời chúc của bạn</label><textarea id="rsvp-message" name="message" rows={3} placeholder="Lời chúc của bạn…" value={values.message} onChange={update} maxLength={1000} aria-invalid={!!errors.message} aria-describedby={errors.message ? 'message-error' : undefined} /><p className="message-count">{values.message.length}/1.000</p>{errors.message && <p className="field-error" id="message-error">{errors.message}</p>}</div>
      <div><label className="sr-only" htmlFor="rsvp-attendance">Xác nhận tham dự</label><div className="select-wrap"><select id="rsvp-attendance" name="attendance" value={values.attendance} onChange={update} required aria-invalid={!!errors.attendance} aria-describedby={errors.attendance ? 'attendance-error' : undefined}><option value="" disabled>Xác nhận tham dự?</option>{attendanceOptions.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select><ChevronDown size={17} aria-hidden="true" /></div>{errors.attendance && <p className="field-error" id="attendance-error">{errors.attendance}</p>}</div>
      <label className="publish-choice"><input type="checkbox" name="publishMessage" checked={values.publishMessage} onChange={update} />Hiển thị tên và lời chúc của mình trên thiệp</label>
      <div className="rsvp-actions">
        <details className="wish-suggestions">
          <summary title="Gợi ý lời chúc"><Lightbulb size={19} aria-hidden="true" /><span className="sr-only">Gợi ý lời chúc</span></summary>
          <div className="wish-suggestion-options" role="group" aria-label="Chọn lời chúc gợi ý"><p>Một chút cảm hứng cho bạn</p>{suggestions.map((text, index) => <button type="button" key={text} disabled={saving} onClick={(event) => addSuggestion(text, event)} aria-label={`Dùng lời chúc gợi ý ${index + 1}`}>{text}</button>)}</div>
        </details>
        <button ref={submitButton} className="button button-navy rsvp-send" type="submit" disabled={saving}>{saving ? 'Đang gửi…' : 'Gửi lời chúc'}</button>
      </div>
      {status && <p role={status.success ? 'status' : 'alert'} className={`form-status ${status.success ? 'success' : 'error'}`}>{status.text}</p>}
    </form>
    <p className="storage-note rsvp-privacy">Bỏ chọn để gửi riêng. Câu trả lời tham dự chỉ chủ thiệp xem được.</p>
    <Wishes key={wishesVersion} />
  </Reveal>{confirmation && <RSVPConfirmation response={confirmation} returnFocus={submitButton} onDismiss={() => setConfirmation(null)} />}</section>;
}
