export const RSVP_KEY = 'graduation-rsvp-v1';
export const attendanceOptions = [
  { value: 'yes', label: 'Mình sẽ tham dự' },
  { value: 'no', label: 'Mình không thể tham dự' },
  { value: 'maybe', label: 'Mình chưa chắc chắn' },
  { value: 'wish', label: 'Mình chỉ gửi lời chúc' },
];

export function validateRSVP(values = {}) {
  const errors = {};
  if (typeof values.name !== 'string' || values.name.trim().length < 2) errors.name = 'Bạn điền họ tên có ít nhất 2 ký tự nhé.';
  else if (values.name.trim().length > 100) errors.name = 'Họ tên tối đa 100 ký tự.';
  if (typeof values.message !== 'string' || values.message.length > 1000) errors.message = 'Lời nhắn tối đa 1.000 ký tự.';
  else if (values.attendance === 'wish' && !values.message.trim()) errors.message = 'Bạn viết lời chúc trước khi gửi nhé.';
  if (!attendanceOptions.some((option) => option.value === values.attendance)) errors.attendance = 'Bạn chọn một câu trả lời nhé.';
  return errors;
}

// Only a confirmed database write counts as a successful submission.
export async function saveRSVP(values, { submissionId = crypto.randomUUID(), fetcher = fetch, storage } = {}) {
  if (Object.keys(validateRSVP(values)).length) throw new Error('Thông tin chưa hợp lệ. Bạn kiểm tra lại nhé.');
  const record = { name: values.name.trim(), message: values.message.trim(), attendance: values.attendance, publishMessage: values.publishMessage === true, submissionId };
  let response;
  try {
    response = await fetcher('/api/rsvp', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(record), signal: AbortSignal.timeout(15000),
    });
  } catch { throw new Error('Chưa gửi được lời chúc. Bạn kiểm tra kết nối rồi thử lại nhé.'); }
  let result;
  try { result = await response.json(); } catch { /* A static host can return HTML instead of the API. */ }
  if (!response.ok || result?.success !== true || result?.submissionId !== submissionId) {
    throw new Error(result?.error || 'Chưa gửi được lời chúc. Dịch vụ lưu lời chúc chưa sẵn sàng, bạn thử lại sau nhé.');
  }
  record.savedAt = result.savedAt;
  try { (storage ?? window.localStorage).setItem(RSVP_KEY, JSON.stringify(record)); }
  catch { /* The server saved it even if this browser cannot cache the form. */ }
  return record;
}

export function loadRSVP(storage = window.localStorage) {
  try {
    const record = JSON.parse(storage.getItem(RSVP_KEY));
    return record && typeof record.name === 'string' && typeof record.message === 'string' && !Object.keys(validateRSVP(record)).length ? record : null;
  } catch { return null; }
}
