const { test, expect } = require('@playwright/test');

test.describe('RentTrek Website & TrekBot E2E', () => {
  test('Trang chủ hiển thị danh mục sản phẩm và nút Chatbot AI', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', err => pageErrors.push(err.message));

    await page.goto('/index.html', { waitUntil: 'domcontentloaded' });

    // 1. Kiểm tra danh mục sản phẩm hiển thị
    const firstCard = page.locator('[data-grid="trang-phuc"] .card').first();
    await expect(firstCard).toBeVisible();

    // 2. Kiểm tra nút mở Chatbot AI (#rt-chat-fab) hiển thị trên trang chủ
    const fab = page.locator('#rt-chat-fab');
    await expect(fab).toBeVisible();
    await expect(fab).toContainText('Tư vấn AI');

    // 3. Mở khung chat và kiểm tra lời chào + quick chips
    await fab.click();
    const panel = page.locator('#rt-chat-panel');
    await expect(panel).toHaveClass(/open/);
    await expect(page.locator('#rt-chat-body')).toContainText('TrekBot');

    // 4. Bấm chip FAQ cục bộ "Bảng giá thuê đồ"
    await page.locator('.rt-chip', { hasText: 'Bảng giá thuê đồ' }).click();
    await expect(page.locator('#rt-chat-body')).toContainText('Bảng giá thuê đồ niêm yết tại RentTrek');

    expect(pageErrors).toEqual([]);
  });

  test('Trang sản phẩm lọc đồ và thêm vào túi thuê hoạt động', async ({ page }) => {
    const pageErrors = [];
    page.on('pageerror', err => pageErrors.push(err.message));

    await page.goto('/san-pham.html', { waitUntil: 'domcontentloaded' });

    const catalogCard = page.locator('#cgrid .card').first();
    await expect(catalogCard).toBeVisible();
    await expect(page.locator('#rt-chat-fab')).toBeVisible();

    // Mở chi tiết sản phẩm đầu tiên và thêm vào túi thuê
    await catalogCard.click();
    await expect(page.locator('#modal')).toHaveClass(/open/);
    await page.locator('#m-add').click();

    await expect(page.locator('.nav [data-count]').first()).toHaveText('1');
    expect(pageErrors).toEqual([]);
  });

  if (process.env.TEST_AI === '1') {
    test('Chatbot AI phản hồi qua Supabase Edge Function & n8n (chạy khi TEST_AI=1)', async ({ page }) => {
      await page.goto('/index.html', { waitUntil: 'domcontentloaded' });
      await page.locator('#rt-chat-fab').click();
      await expect(page.locator('#rt-chat-panel')).toHaveClass(/open/);

      const chatInput = page.locator('#rt-chat-input');
      await chatInput.fill('Mình sắp đi Tà Xùa 2 ngày 1 đêm, gợi ý giúp mình áo khoác phù hợp nhé');

      const responsePromise = page.waitForResponse(
        res => res.url().includes('/functions/v1/renttrek-chat') && res.request().method() === 'POST',
        { timeout: 100000 }
      );
      await page.locator('#rt-chat-send').click();

      const apiRes = await responsePromise;
      expect(apiRes.status()).toBe(200);
      const json = await apiRes.json();
      expect(typeof json.reply).toBe('string');
      expect(json.reply.length).toBeGreaterThan(20);

      // Kiểm tra tin nhắn AI hiển thị trong khung chat (không phải thông báo bảo trì fallback)
      const botBubbles = page.locator('.rt-msg.bot .rt-msg-bubble');
      await expect(botBubbles.last()).not.toContainText('đang trong quá trình nâng cấp kết nối dữ liệu', { timeout: 15000 });
    });
  }
});
