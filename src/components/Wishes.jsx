import { useEffect, useState } from 'react';
import { invitation } from '../data/invitation';

const dateFormat = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: invitation.event.timezone });
function displayDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const parts = Object.fromEntries(dateFormat.formatToParts(date).map(({ type, value }) => [type, value]));
  return `${parts.day}-${parts.month} ${parts.hour}:${parts.minute}`;
}

export default function Wishes() {
  const [wishes, setWishes] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [nextCursor, setNextCursor] = useState(null);
  const [refresh, setRefresh] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError('');
    async function load() {
      try {
        const response = await fetch(`/api/wishes${cursor ? `?before=${cursor}` : ''}`, { signal: controller.signal });
        const data = await response.json();
        if (!response.ok || !Array.isArray(data.wishes)) throw new Error();
        if (controller.signal.aborted) return;
        setWishes((previous) => cursor ? [...previous, ...data.wishes] : data.wishes);
        setNextCursor(data.nextCursor);
      } catch {
        if (!controller.signal.aborted) setError('Chưa tải được lời chúc. Bạn thử lại nhé.');
      } finally { if (!controller.signal.aborted) setLoading(false); }
    }
    void load();
    return () => controller.abort();
  }, [cursor, refresh]);

  return <div className="wishes" aria-labelledby="wishes-title" aria-busy={loading}>
    <h3 id="wishes-title">Những lời chúc yêu thương</h3>
    <div className="wishes-scroll" role="region" aria-label="Danh sách lời chúc" tabIndex={0}>
    {wishes.length > 0 && <ul className="wishes-list">{wishes.map((wish) => <li key={wish.id}>
      <div className="wish-heading">
        <span className="wish-author">{wish.name}</span><time dateTime={wish.created_at}>{displayDate(wish.created_at)}</time>
      </div>
      <p className="wish-message">{wish.message}</p>
    </li>)}</ul>}
    {!loading && !error && wishes.length === 0 && <p className="wishes-empty">Chưa có lời chúc công khai. Bạn là người đầu tiên gửi nhé!</p>}
    {loading && <p className="storage-note" role="status">Đang tải lời chúc…</p>}
    {error && <p className="field-error">{error}</p>}
    {(nextCursor || error) && <div className="wishes-actions">
      {nextCursor && !error && <button type="button" onClick={() => setCursor(nextCursor)} disabled={loading}>Xem thêm lời chúc</button>}
      {error && <button type="button" onClick={() => setRefresh((previous) => previous + 1)} disabled={loading}>Thử tải lại lời chúc</button>}
    </div>}
    </div>
  </div>;
}
