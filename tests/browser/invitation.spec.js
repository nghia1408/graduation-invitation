import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/wishes*', (route) => route.fulfill({ json: { wishes: [], nextCursor: null } }));
});

async function visitInvitation(page, url) {
  await page.goto(url);
  await page.getByRole('button', { name: 'Mở thiệp', exact: true }).click();
  await page.locator('main').dispatchEvent('pointerdown');
}

test('screen sizes: sections, assets, aligned cover and no horizontal overflow', async ({ page }) => {
  test.setTimeout(90000);
  const failures = [];
  page.on('pageerror', (error) => failures.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') failures.push(message.text()); });
  await visitInvitation(page, '/?guest=Minh');
  await expect(page.locator('.guest-name')).toHaveText('Minh');
  await expect(page.locator('.ribbon > span')).toHaveText('Huỳnh Khánh Ngân');
  await expect(page.locator('.university')).toContainText('ĐH Giao thông vận tải TP.HCM');
  await expect(page.locator('.venue .address')).toHaveText('Số 2, đường Võ Oanh, P. Thạnh Mỹ Tây, TP. HCM');
  await expect(page.locator('main > section')).toHaveCount(8);
  // Preload offscreen Swiper slides for full-page visual inspection only.
  await page.locator('main img').evaluateAll((images) => images.forEach((image) => { image.loading = 'eager'; }));
  for (const width of [320, 351, 375, 390, 401, 430, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const section of await page.locator('main > section').all()) await section.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForFunction(() => [...document.querySelectorAll('main img')].every((image) => image.complete && image.naturalWidth > 0));
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    const title = await page.locator('.hero h1').boundingBox();
    const heading = await page.locator('.hero-heading').boundingBox();
    const hero = await page.locator('.hero').boundingBox();
    const ribbon = await page.locator('.ribbon').boundingBox();
    expect(Math.abs((title.x + title.width / 2) - (heading.x + heading.width / 2))).toBeLessThan(1);
    expect(Math.abs(ribbon.y - hero.y)).toBeLessThan(1);
    expect(ribbon.x + ribbon.width).toBeLessThan(heading.x);
    const schoolLine = page.getByRole('heading', { level: 2, name: 'Trường Đại học Giao thông vận tải TP. Hồ Chí Minh' });
    await expect(schoolLine).toHaveCSS('white-space', 'nowrap');
    await expect(schoolLine).toHaveCSS('text-transform', 'uppercase');
    await expect(schoolLine).toHaveCSS('font-weight', '700');
    expect(await schoolLine.evaluate((element) => element.scrollWidth <= element.clientWidth), `Tên trường không tràn ở ${width}px`).toBe(true);
    const name = await page.locator('.ribbon > span').boundingBox();
    const major = await page.locator('.ribbon > small').boundingBox();
    const years = await page.locator('.ribbon > i').boundingBox();
    expect(major.x + major.width).toBeLessThan(name.x);
    expect(name.y + name.height).toBeLessThan(years.y);
    if (width === 390) {
      await page.locator('.hero').screenshot({ path: '.qa/screenshots/hero-uth-390.png' });
      for (const section of ['invitation', 'memories', 'gallery', 'thank-you']) await page.locator(`#${section}`).screenshot({ path: `.qa/screenshots/photos-${section}-390.png` });
    }
    await page.screenshot({ path: `.qa/screenshots/${width}.png`, fullPage: true });
  }
  expect(await page.locator('.university img').evaluate((image) => {
    const canvas = document.createElement('canvas');
    canvas.width = image.naturalWidth; canvas.height = image.naturalHeight;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    return context.getImageData(0, 0, 1, 1).data[3];
  })).toBe(0);
  const imageSources = await page.locator('main img:not(.university img)').evaluateAll((images) => [...new Set(images.map((image) => new URL(image.currentSrc).pathname))]);
  expect(imageSources).toHaveLength(12);
  expect(imageSources.every((src) => src.startsWith('/images/khanh-ngan/'))).toBe(true);
  expect(await page.locator('main img:not(.university img)').evaluateAll((images) => images.every((image) => getComputedStyle(image).objectFit === 'contain'))).toBe(true);
  await expect(page.locator('.demo-note')).toHaveCount(0);
  expect(failures).toEqual([]);
});

test('UTH map opens on request without changing the directions link', async ({ page }) => {
  await page.route('https://www.google.com/maps/embed*', (route) => route.fulfill({ contentType: 'text/html', body: '<p>Map preview</p>' }));
  await visitInvitation(page, '/');
  await expect(page.locator('#venue-map-frame')).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'XEM CHỈ ĐƯỜNG' })).toHaveAttribute('href', 'https://www.google.com/maps?cid=13475147582304102812');
  await page.getByRole('button', { name: 'Xem bản đồ tại đây' }).click();
  await expect(page.locator('#venue-map-frame')).toHaveAttribute('src', /https:\/\/www.google.com\/maps\/embed\?pb=/);
  await expect(page.getByRole('button', { name: 'Ẩn bản đồ' })).toHaveAttribute('aria-expanded', 'true');
  await page.getByRole('button', { name: 'Ẩn bản đồ' }).click();
  await expect(page.locator('#venue-map-frame')).toHaveCount(0);
});

test('RSVP validates, submits to API, and restores cached fields', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route('**/api/rsvp', async (route) => {
    const body = route.request().postDataJSON();
    expect(body.message).toBe('Chúc mừng bạn tốt nghiệp!');
    await route.fulfill({ json: { success: true, submissionId: body.submissionId, savedAt: new Date().toISOString() } });
  });
  await visitInvitation(page, '/');
  await page.getByRole('button', { name: 'Gửi lời chúc', exact: true }).click();
  await expect(page.locator('#name-error')).toBeVisible();
  await expect(page.locator('#attendance-error')).toBeVisible();
  await page.locator('#rsvp-name').fill('Minh Anh');
  await page.getByRole('combobox', { name: 'Xác nhận tham dự', exact: true }).selectOption('yes');
  await page.locator('#rsvp-message').fill('Chúc mừng bạn tốt nghiệp!');
  await page.getByRole('button', { name: 'Gửi lời chúc', exact: true }).click();
  const confirmation = page.getByRole('dialog', { name: 'Hẹn gặp bạn tại lễ tốt nghiệp!' });
  await expect(confirmation).toBeVisible();
  await expect(confirmation).toContainText('Gửi Minh Anh,');
  await expect(confirmation).toContainText('14:00–16:00');
  await expect(confirmation).toContainText('27/12/2026');
  await page.screenshot({ path: '.qa/screenshots/rsvp-confirmation.png' });
  await expect(confirmation.getByRole('button', { name: 'Đóng lời cảm ơn' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(confirmation.getByRole('button', { name: 'Hẹn gặp bạn nhé' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(confirmation).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Gửi lời chúc' })).toBeFocused();
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('graduation-rsvp-v1')).name)).toBe('Minh Anh');
  await page.reload();
  await page.getByRole('button', { name: 'Mở thiệp', exact: true }).click();
  await expect(page.locator('#rsvp-name')).toHaveValue('Minh Anh');
  await expect(page.getByRole('combobox', { name: 'Xác nhận tham dự', exact: true })).toHaveValue('yes');
});

test('wish-only requires a message and keeps text when API fails', async ({ page }) => {
  await page.route('**/api/rsvp', (route) => route.fulfill({ status: 503, json: { error: 'Chưa lưu được lời chúc. Bạn thử gửi lại sau nhé.' } }));
  await visitInvitation(page, '/?guest=Minh');
  await page.locator('#rsvp-attendance').selectOption('wish');
  await page.getByRole('button', { name: 'Gửi lời chúc' }).click();
  await expect(page.locator('#message-error')).toBeVisible();
  await page.locator('#rsvp-message').fill('Chúc bạn thật nhiều thành công!');
  await page.getByRole('button', { name: 'Gửi lời chúc' }).click();
  await expect(page.getByRole('alert')).toContainText('Chưa lưu');
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('#rsvp-message')).toHaveValue('Chúc bạn thật nhiều thành công!');
  expect(await page.evaluate(() => localStorage.getItem('graduation-rsvp-v1'))).toBeNull();
});

test('public wishes load, paginate, refresh after submit and render HTML as text', async ({ page }) => {
  let submitted = false;
  const wish = { id: 8, name: 'Minh', message: '<script>alert(1)</script> Chúc mừng!', created_at: '2026-12-15T00:00:00Z' };
  await page.route('**/api/wishes*', (route) => {
    const more = new URL(route.request().url()).searchParams.has('before');
    return route.fulfill({ json: { wishes: more ? [{ ...wish, id: 7, name: 'Lan' }] : [{ ...wish, message: submitted ? 'Lời chúc mới' : wish.message }], nextCursor: more || submitted ? null : 8 } });
  });
  await page.route('**/api/rsvp', (route) => {
    const body = route.request().postDataJSON();
    expect(body.publishMessage).toBe(true);
    submitted = true;
    return route.fulfill({ json: { success: true, submissionId: body.submissionId, savedAt: new Date().toISOString() } });
  });
  await visitInvitation(page, '/?guest=Minh');
  await expect(page.locator('.wish-message')).toHaveText(wish.message);
  await expect(page.getByRole('button', { name: 'Làm mới lời chúc' })).toHaveCount(0);
  expect(await page.locator('.wishes-list li').first().evaluate((element) => {
    const heading = element.querySelector('.wish-heading');
    return Boolean(heading.compareDocumentPosition(element.querySelector('.wish-message')) & Node.DOCUMENT_POSITION_FOLLOWING);
  })).toBe(true);
  await page.getByRole('button', { name: 'Xem thêm lời chúc' }).click();
  await expect(page.locator('.wishes-list li')).toHaveCount(2);
  await page.locator('#rsvp-attendance').selectOption('wish');
  await page.locator('#rsvp-message').fill('Lời chúc mới');
  await page.getByRole('button', { name: 'Gửi lời chúc' }).click();
  await expect(page.getByRole('dialog', { name: 'Đã nhận được lời thương' })).toBeVisible();
  await page.getByRole('button', { name: 'Tiếp tục xem thiệp', exact: true }).click();
  await expect(page.locator('.wish-message')).toHaveText('Lời chúc mới');
});

test('compact wishes show timestamps, scroll inside the panel and offer optional suggestions', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 900 });
  const names = ['Minh Anh', 'Em Y', 'Bạn đồng hành ♡', 'Võ Phạm Minh Nghĩa'];
  await page.route('**/api/wishes*', (route) => route.fulfill({ json: {
    wishes: Array.from({ length: 8 }, (_, index) => ({ id: 20 - index, name: names[index % names.length], message: index % 2 ? 'Chúc Ngân luôn tự tin, tỏa sáng và có thật nhiều trải nghiệm đáng nhớ trên hành trình phía trước. Mong những điều tốt đẹp sẽ đến với bạn! 💐' : 'Chúc mừng Ngân tốt nghiệp! 🎓 Chúc bạn luôn vui vẻ và thành công trên hành trình mới nhé. ♡', created_at: '2026-12-15T06:20:00Z' })), nextCursor: null,
  } }));
  await visitInvitation(page, '/?guest=Minh');
  await expect(page.locator('.wish-heading time').first()).toHaveText('15-12 13:20');
  const panel = page.getByRole('region', { name: 'Danh sách lời chúc', exact: true });
  expect(await panel.evaluate((element) => element.scrollHeight > element.clientHeight)).toBe(true);
  await page.locator('#rsvp-message').fill('Lời chúc mình tự viết.');
  await page.locator('.wish-suggestions > summary').click();
  await page.getByRole('button', { name: 'Dùng lời chúc gợi ý 1' }).click();
  await expect(page.locator('#rsvp-message')).toHaveValue(/Lời chúc mình tự viết\.\nChúc mừng Ngân tốt nghiệp!/);
  await expect(page.locator('#rsvp-message')).toBeFocused();
  await expect(page.locator('.wish-suggestions')).not.toHaveAttribute('open');
  await page.locator('#rsvp-message').fill('Chúc Ngân tốt nghiệp thật rực rỡ và luôn vững tin trên hành trình mới! 🎓');
  await page.locator('#rsvp-attendance').selectOption('yes');
  await page.locator('#rsvp').screenshot({ path: '.qa/screenshots/compact-wishes-390.png' });
  await panel.hover();
  const pageY = await page.evaluate(() => scrollY);
  await page.mouse.wheel(0, 220);
  await expect.poll(() => panel.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
  expect(await page.evaluate(() => scrollY)).toBe(pageY);
});

for (const [attendance, title] of [['no', 'Cảm ơn bạn đã hồi đáp'], ['maybe', 'Mong sẽ được gặp bạn']]) {
  test(`confirmation matches attendance: ${attendance}`, async ({ page }) => {
    await page.route('**/api/rsvp', (route) => route.fulfill({ json: { success: true, submissionId: route.request().postDataJSON().submissionId, savedAt: new Date().toISOString() } }));
    await page.setViewportSize({ width: 375, height: 667 });
    await visitInvitation(page, '/?guest=Minh');
    await page.locator('#rsvp-attendance').selectOption(attendance);
    await page.getByRole('button', { name: 'Gửi lời chúc' }).click();
    await expect(page.getByRole('dialog', { name: title })).toBeVisible();
    await expect(page.locator('.confirmation-event')).toHaveCount(0);
    await page.getByRole('button', { name: 'Đóng lời cảm ơn' }).click();
    await expect(page.getByRole('dialog')).toHaveCount(0);
  });
}

test('gallery stays fixed without zoom; album controls and thumbnails work', async ({ page }) => {
  await visitInvitation(page, '/');
  const firstPhoto = page.locator('.gallery-item').first();
  await firstPhoto.scrollIntoViewIfNeeded();
  const before = await firstPhoto.boundingBox();
  await firstPhoto.hover();
  await firstPhoto.click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.locator('.gallery-section button')).toHaveCount(0);
  expect(await firstPhoto.boundingBox()).toEqual(before);
  await page.getByRole('button', { name: 'Trang album sau' }).click();
  await expect(page.getByRole('button', { name: 'Xem ảnh album 2' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.album-thumbnails button')).toHaveCount(12);
  await page.getByRole('button', { name: 'Xem ảnh album 12' }).click();
  await expect(page.getByRole('button', { name: 'Xem ảnh album 12' })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: 'Trang album sau' })).toBeDisabled();
});

test('music starts only after interaction and can be paused', async ({ page }) => {
  await page.goto('/');
  expect(await page.locator('audio').evaluate((audio) => audio.paused)).toBe(true);
  await page.getByRole('button', { name: 'Mở thiệp', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Tắt nhạc nền' })).toHaveAttribute('aria-pressed', 'true');
  await page.getByRole('button', { name: 'Tắt nhạc nền' }).click();
  expect(await page.locator('audio').evaluate((audio) => audio.paused)).toBe(true);
});

test('long HTML-like guest names remain text without overflow', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await visitInvitation(page, '/?guest=' + encodeURIComponent('<script>alert(1)</script>' + 'Minh'.repeat(35)));
  await expect(page.locator('.guest-name')).toContainText('<script>');
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test('mobile touch swipe advances the album', async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
  const page = await context.newPage();
  await visitInvitation(page, 'http://127.0.0.1:5173/');
  const stage = page.locator('.swiper');
  await stage.scrollIntoViewIfNeeded();
  const box = await stage.boundingBox();
  const client = await context.newCDPSession(page);
  const y = box.y + box.height / 2 - 70;
  await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: box.x + box.width * .8, y }] });
  for (let step = 1; step <= 8; step++) await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: box.x + box.width * (.8 - step * .6 / 8), y }] });
  await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await expect(page.getByRole('button', { name: 'Xem ảnh album 2' })).toHaveAttribute('aria-pressed', 'true');
  await context.close();
});

test('share fallback copies the personalized URL', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.addInitScript(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }); });
  await visitInvitation(page, '/?guest=Minh');
  await page.getByRole('button', { name: 'Chia sẻ thiệp mời' }).click();
  await expect(page.getByRole('status')).toHaveText('Đã sao chép đường link thiệp mời.');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toContain('?guest=Minh');
});

test('entrance and scroll animations reveal content without scaling photos', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await visitInvitation(page, '/');
  await expect(page.locator('.hero-portrait')).toHaveCSS('opacity', '1');
  await page.locator('.portrait-caption').scrollIntoViewIfNeeded();
  await expect(page.locator('.portrait-caption .signature-ink')).toHaveCSS('opacity', '1');
  for (const selector of ['.invitation-card', '.film-strip', '.letter-paper', '.gallery-item']) {
    for (const item of await page.locator(selector).all()) {
      await item.scrollIntoViewIfNeeded();
      await expect(item).toHaveCSS('opacity', '1');
    }
  }
  expect(await page.locator('main img').evaluateAll((images) => images.every((image) => getComputedStyle(image).transform === 'none'))).toBe(true);
});

test('reduced motion leaves the cover visible and disables the sash animation', async ({ page }) => {
  await visitInvitation(page, '/');
  await expect(page.locator('.hero-portrait')).toHaveCSS('opacity', '1');
  await expect(page.locator('.ribbon')).toHaveCSS('animation-name', 'none');
  await expect(page.locator('.auto-scroll-toggle')).toHaveCount(0);
  await expect(page.locator('.opening-confetti')).toHaveCount(0);
});

test('one tap plays the MP3 and scrolls; touching the page stops scrolling without controls', async ({ page }) => {
  test.setTimeout(45000);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Mở thiệp', exact: true })).toBeVisible();
  await expect(page.locator('.opening-confetti')).toHaveCount(0);
  await page.getByRole('button', { name: 'Mở thiệp', exact: true }).click();
  await expect(page.locator('.opening-confetti span')).toHaveCount(36);
  await expect(page.locator('.opening-confetti')).toHaveCSS('pointer-events', 'none');
  await expect(page.getByRole('button', { name: 'Tắt nhạc nền' })).toBeVisible();
  await expect.poll(() => page.locator('audio').evaluate((audio) => audio.currentTime)).toBeGreaterThan(0);
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 7000 }).toBeGreaterThan(35);
  const scrollRate = await page.evaluate(async () => {
    const started = performance.now();
    const initialY = scrollY;
    await new Promise((resolve) => setTimeout(resolve, 700));
    return (scrollY - initialY) * 1000 / (performance.now() - started);
  });
  expect(scrollRate).toBeGreaterThan(45);
  expect(scrollRate).toBeLessThan(65);
  await expect(page.locator('.opening-confetti')).toHaveCount(0);
  await expect(page.getByRole('button', { name: /cuộn tự động/i })).toHaveCount(0);
  await page.mouse.click(180, 300);
  await page.waitForTimeout(300);
  const pausedAt = await page.evaluate(() => scrollY);
  await page.waitForTimeout(2200);
  expect(await page.evaluate(() => scrollY)).toBe(pausedAt);
  await page.mouse.wheel(0, 120);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(pausedAt);
});

test('an unavailable audio file does not block opening or automatic scrolling', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.route('**/music/**', (route) => route.fulfill({ status: 404, body: '' }));
  await page.goto('/');
  await page.getByRole('button', { name: 'Mở thiệp', exact: true }).click();
  await expect(page.locator('main')).toBeVisible();
  await expect(page.locator('.music-error')).toContainText('Bạn vẫn có thể xem thiệp');
  await expect.poll(() => page.evaluate(() => scrollY), { timeout: 7000 }).toBeGreaterThan(30);
});
