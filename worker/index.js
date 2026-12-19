import { validateRSVP } from '../src/utils/rsvp.js';

const json = (body, status = 200, headers = {}) => Response.json(body, {
  status, headers: { 'Cache-Control': 'no-store', ...headers },
});

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (url.pathname === '/api/wishes') {
      if (request.method !== 'GET') return json({ error: 'Chỉ hỗ trợ xem lời chúc.' }, 405, { Allow: 'GET' });
      if (!env.DB) return json({ error: 'Dịch vụ lời chúc chưa được cấu hình.' }, 503);
      const before = url.searchParams.get('before');
      const cursor = before === null ? Number.MAX_SAFE_INTEGER : Number(before);
      if (!Number.isSafeInteger(cursor) || cursor < 1) return json({ error: 'Trang lời chúc không hợp lệ.' }, 400);
      try {
        // Never publish attendance or private submission IDs.
        const { results } = await env.DB.prepare(`SELECT rowid AS id, name, message, created_at
          FROM responses WHERE is_public = 1 AND length(trim(message)) > 0 AND rowid < ?
          ORDER BY rowid DESC LIMIT 11`).bind(cursor).all();
        const wishes = results.slice(0, 10);
        return json({ wishes, nextCursor: results.length > 10 ? wishes.at(-1).id : null });
      } catch { return json({ error: 'Chưa tải được lời chúc. Bạn thử lại nhé.' }, 503); }
    }
    if (url.pathname !== '/api/rsvp') return json({ error: 'Không tìm thấy API.' }, 404);
    if (request.method !== 'POST') return json({ error: 'Chỉ hỗ trợ gửi lời chúc.' }, 405, { Allow: 'POST' });
    const origin = request.headers.get('Origin');
    if ((origin && origin !== url.origin) || request.headers.get('Sec-Fetch-Site') === 'cross-site') {
      return json({ error: 'Bạn mở thiệp để gửi lời chúc nhé.' }, 403);
    }
    if (request.headers.get('Content-Type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
      return json({ error: 'Định dạng dữ liệu không hợp lệ.' }, 415);
    }
    if (!env.DB || !env.RSVP_RATE_LIMITER) return json({ error: 'Dịch vụ lưu lời chúc chưa được cấu hình.' }, 503);
    try {
      const { success } = await env.RSVP_RATE_LIMITER.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' });
      if (!success) return json({ error: 'Bạn gửi hơi nhanh. Đợi một phút rồi thử lại nhé.' }, 429, { 'Retry-After': '60' });
      // Bound the actual streamed body, including requests without Content-Length.
      const reader = request.body?.getReader();
      if (!reader) return json({ error: 'Thiếu nội dung lời chúc.' }, 400);
      const chunks = [];
      let size = 0;
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > 8192) { await reader.cancel(); return json({ error: 'Nội dung quá dài.' }, 413); }
        chunks.push(value);
      }
      const bytes = new Uint8Array(size);
      let offset = 0;
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.byteLength; }
      let values;
      try { values = JSON.parse(new TextDecoder().decode(bytes)); }
      catch { return json({ error: 'Dữ liệu không hợp lệ.' }, 400); }
      if (!values || typeof values !== 'object' || Array.isArray(values)) return json({ error: 'Dữ liệu không hợp lệ.' }, 400);
      const errors = validateRSVP(values);
      if (Object.keys(errors).length) return json({ error: 'Bạn kiểm tra lại thông tin nhé.', errors }, 400);
      if (values.publishMessage !== undefined && typeof values.publishMessage !== 'boolean') return json({ error: 'Lựa chọn hiển thị không hợp lệ.' }, 400);
      if (typeof values.submissionId !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(values.submissionId)) {
        return json({ error: 'Mã gửi không hợp lệ. Bạn tải lại trang nhé.' }, 400);
      }
      const savedAt = new Date().toISOString();
      await env.DB.prepare(`INSERT INTO responses (id, name, message, attendance, created_at, is_public)
        VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT(id) DO NOTHING`)
        .bind(values.submissionId, values.name.trim(), values.message.trim(), values.attendance, savedAt,
          values.publishMessage === true && values.message.trim() ? 1 : 0).run();
      return json({ success: true, submissionId: values.submissionId, savedAt });
    } catch {
      return json({ error: 'Chưa lưu được lời chúc. Bạn thử gửi lại sau nhé.' }, 503);
    }
  },
};
