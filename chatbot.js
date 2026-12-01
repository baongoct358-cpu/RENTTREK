/**
 * RentTrek — Chatbot AI Tư Vấn Khách Hàng (TrekBot)
 * 
 * Kiến trúc phân tầng (Tiered Resolution):
 * 1. Tầng FAQ Cục Bộ (Local FAQ Engine): Trả lời tức thì (< 10ms) các câu hỏi chính sách,
 *    cọc đồ, quy trình thuê, trả đồ, liên hệ dựa trên dữ liệu chính thức đã xác nhận của RentTrek.
 *    Hoạt động 100% độc lập, không phụ thuộc vào Gemini API hay kết nối mạng.
 * 2. Tầng Gemini AI (Supabase Edge Function): Tư vấn chuyên sâu về cung đường trekking,
 *    phối đồ theo thời tiết và nhu cầu chuyến đi.
 * 3. Tầng Fallback Sản Phẩm Thực Tế: Tự động truy xuất danh mục đồ thật từ Supabase
 *    khi AI đang bảo trì, đảm bảo khách luôn xem được ảnh, giá và thêm vào Túi thuê.
 */
(() => {
  // 1. Cấu hình & Biến trạng thái
  const SESSION_KEY = 'renttrek_chat_history_v2';
  // Mã phiên riêng của mỗi tab/khách: giữ nguyên sau khi refresh, đổi khi bắt đầu chat mới.
  const CHAT_SESSION_ID_KEY = 'renttrek_chat_session_id_v1';
  function newChatSessionId() {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    return `rt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
  let chatSessionId;
  try {
    chatSessionId = sessionStorage.getItem(CHAT_SESSION_ID_KEY) || newChatSessionId();
    sessionStorage.setItem(CHAT_SESSION_ID_KEY, chatSessionId);
  } catch (_e) {
    chatSessionId = newChatSessionId();
  }
  let chatOpen = false;
  let isSending = false;
  let messages = [];

  const cfg = window.RENTTREK_CONFIG || {};
  const SUPABASE_URL = cfg.SUPABASE_URL || '';
  const SUPABASE_ANON_KEY = cfg.SUPABASE_ANON_KEY || '';
  const EDGE_FUNC_URL = cfg.CHATBOT_FUNCTION_URL || (SUPABASE_URL ? `${SUPABASE_URL}/functions/v1/renttrek-chat` : '');
  const EDGE_FUNC_KEY = cfg.CHATBOT_PUBLIC_KEY || SUPABASE_ANON_KEY;

  // Khôi phục lịch sử chat từ sessionStorage
  try {
    const saved = sessionStorage.getItem(SESSION_KEY);
    if (saved) messages = JSON.parse(saved);
  } catch (e) {
    messages = [];
  }

  // 2. Dữ liệu Chính sách Chính thức của RENTTREK (Đã xác nhận từ mã nguồn website)
  const FAQ_DATABASE = [
    {
      id: 'bang_gia',
      keywords: ['bang gia', 'gia thue', 'bao nhieu tien', 'gia ca', 'gia bao nhieu', 'them ngay', 'cong 20k', '20.000', 'chi phi'],
      response: `**Bảng giá thuê đồ niêm yết tại RentTrek:**

• **Mũ chống nắng**: 35.000đ / lượt
• **Kính chống tia UV**: 30.000đ / lượt
• **Áo khoác trekking & giữ nhiệt**: 70.000đ – 120.000đ / lượt
• **Quần trekking nhanh khô**: từ 70.000đ / lượt
• **Giày trekking chống trượt**: 70.000đ – 160.000đ / lượt (tùy mẫu)
• **Balo trekking trợ lực**: 80.000đ – 160.000đ / lượt
• **Gậy trekking**: 45.000đ / lượt
• **Thuê thêm ngày**: Cố định chỉ **+20.000đ / ngày / món**.

*(Giá niêm yết cho 1 lượt thuê cuối tuần 1–2 ngày, chưa bao gồm tiền cọc và phí ship 2 chiều).*`,
      chips: ['Chính sách đặt cọc', 'Cách thức thuê đồ', 'Tư vấn chọn size']
    },
    {
      id: 'coc_thue',
      keywords: ['coc', 'dat coc', 'tien coc', 'chinh sach coc', 'giay to', 'cccd', 'hoan coc', 'phi thue', 'bao nhieu tien coc', 'chinh sach', 'chinh sach thue'],
      response: `**Chính sách đặt cọc & thuê đồ tại RentTrek:**

• **Hình thức đặt cọc**: Bạn có thể linh hoạt chọn 1 trong 2 hình thức:
  - Cọc bằng **bản gốc CCCD**, hoặc
  - Cọc bằng **tiền mặt** (linh hoạt theo nhu cầu của bạn).
• **Thời gian hoàn cọc**: Shop hoàn cọc **100% ngay tại chỗ** sau khi bạn trả đồ và shop kiểm tra xong đồ.
• **Giá thuê niêm yết**: Tính cho **1 lượt thuê tiêu chuẩn** (thường là chuyến đi cuối tuần 1–2 ngày).
• **Thuê thêm ngày**: Nếu đi dài ngày hơn, phí thuê thêm cố định chỉ **+20.000đ / ngày / món** (áp dụng cho mọi món đồ).

*(Lưu ý: Để biết số tiền cọc cụ thể cho từng món nếu bạn chọn cọc tiền mặt, bạn có thể gọi hoặc sao chép số hotline shop **0798 138 804** nhé)*`,
      chips: ['Cách thức thuê đồ', 'Cách trả đồ trước 22h', 'Bảng giá thuê đồ', 'Sao chép số: 0798 138 804']
    },
    {
      id: 'cach_thue',
      keywords: ['cach thue', 'cach thuc thue', 'quy trinh thue', 'thue nhu the nao', 'cach thue do', 'muon thue', 'cach dat', 'dat thue', 'ship', 'giao hang', 'nhan hang', 'dat do', 'lay do', 'ship 2 chieu'],
      response: `**Quy trình 4 bước thuê đồ online tại RentTrek:**

1. **Chọn đồ & Size**: Xem danh mục đồ trên web, chọn size phù hợp và bấm **"+ Túi thuê"**.
2. **Chốt đơn**: Mở "Túi thuê", bấm **"Copy đơn & sao chép số liên hệ"** để gửi shop qua Zalo hoặc Instagram @renttrek.store giữ đồ đúng ngày cho bạn.
3. **Đặt cọc**: Đặt cọc linh hoạt bằng bản gốc CCCD hoặc tiền mặt.
4. **Nhận đồ**:
   - **Giao tận nơi**: Shop hỗ trợ ship 2 chiều tận nơi (khách thanh toán phí ship cho shipper).
   - **Lấy trực tiếp**: Bạn có thể hẹn ghé trực tiếp shop để nhận đồ.

*(Đồ đã được shop giặt sấy khử khuẩn sạch sẽ, nhận là bạn sẵn sàng lên đường!)*`,
      chips: ['Chính sách đặt cọc', 'Cách trả đồ trước 22h', 'Xem Tất cả sản phẩm', 'Sao chép số: 0798 138 804']
    },
    {
      id: 'tra_do',
      keywords: ['tra do', 'tra hang', 'han tra', 'may gio tra', '22h', 'giat do', 've sinh', 'co can giat khong', 'hong do', 'lam rach', 'lam hong', 'bao quan'],
      response: `**Quy định trả đồ & bảo quản đồ RentTrek:**

• **Hạn trả đồ**: Bạn vui lòng gửi trả đồ **trước 22h00** của ngày kết thúc thuê.
• **Quy định giặt đồ**: **KHÔNG tự ý giặt đồ**. Sau mỗi lượt thuê, shop sẽ tự vệ sinh và sấy khử khuẩn bằng quy trình chuyên dụng. Sau chuyến đi, bạn chỉ cần gom đồ gửi trả lại cho shop.
• **Bảo quản đồ**: Giữ gìn đồ trong suốt chuyến đi. Trường hợp đồ bị rách, thủng hoặc hư hại nặng do sử dụng sai cách, shop sẽ phụ thu tùy theo mức độ thiệt hại thực tế.
• **Hoàn cọc**: Shop kiểm tra đồ xong sẽ lập tức hoàn cọc liền cho bạn!`,
      chips: ['Chính sách đặt cọc', 'Cách thức thuê đồ', 'Sao chép số: 0798 138 804']
    },
    {
      id: 'lien_he',
      keywords: ['lien he', 'hotline', 'so dien thoai', 'sdt', 'dia chi', 'zalo', 'instagram', 'shop o dau', 'cua hang', 'tong dai', 'so shop'],
      response: `**Thông tin liên hệ chính thức của RentTrek:**

• **Hotline / Zalo hỗ trợ**: **0798 138 804** (Bấm nút bên dưới để sao chép số hoặc gọi ngay)
• **Instagram**: [@renttrek.store](https://www.instagram.com/renttrek.store)
• **Kênh hỗ trợ**: Bạn có thể gọi trực tiếp hoặc sao chép số để dán tìm kiếm trên Zalo, hoặc nhắn qua Instagram bất kỳ lúc nào để được kiểm tra lịch trống và tư vấn chọn size.

*(Nếu bạn cần đến thử đồ trực tiếp, vui lòng liên hệ trước qua điện thoại để nhân viên chuẩn bị sẵn đồ nhé!)*`,
      chips: ['Sao chép số: 0798 138 804', 'Gọi hotline: 0798 138 804', 'Instagram shop', 'Xem Bảng giá thuê']
    },
    {
      id: 'gap_nhan_vien',
      keywords: ['gap nhan vien', 'nhan vien', 'ho tro truc tiep', 'muon gap', 'can tu van truc tiep', 'noi chuyen voi nguoi', 'can nguoi tu van', 'chat voi nguoi', 'gap nguoi that', 'lien he truc tiep'],
      response: `[CONTACT_STAFF]`,
      chips: []
    },
    {
      id: 'huong_dan_web',
      keywords: ['huong dan', 'su dung web', 'tui thue', 'gio hang', 'cach xem', 'chon size', 'them vao tui', 'cach dung'],
      response: `**Hướng dẫn sử dụng website RentTrek:**

• **Tìm đồ**: Bạn vào trang [Tất cả đồ](san-pham.html) để lọc theo danh mục (Trang phục hoặc Phụ kiện) hoặc chọn nhanh loại đồ (Áo, Quần, Giày, Balo, Gậy...).
• **Xem chi tiết & Thử size**: Bấm vào bất kỳ thẻ sản phẩm nào để mở cửa sổ xem ảnh lớn, đọc thông số, chọn size và chọn số ngày thuê thêm.
• **Túi thuê**: Bấm **"Thêm vào túi thuê"** để gom các món cần thuê. Sau đó mở **Túi thuê** ở góc dưới phải để xem tạm tính và bấm nút **"Copy đơn & sao chép số liên hệ"** để gửi shop chốt đơn ngay!`,
      chips: ['Xem Bảng giá thuê', 'Chính sách cọc & thuê', 'Tư vấn đồ đi leo núi']
    }
  ];

  // 3. Hàm chuẩn hóa tiếng Việt để so khớp từ khóa
  function removeVietnameseTones(str) {
    return String(str ?? '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd').replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  // Khớp câu hỏi với cơ sở dữ liệu FAQ cục bộ
  function matchLocalFAQ(userText) {
    const normalized = removeVietnameseTones(userText);
    for (const faq of FAQ_DATABASE) {
      for (const kw of faq.keywords) {
        const normKw = removeVietnameseTones(kw);
        if (normalized.includes(normKw) || normKw.includes(normalized)) {
          return faq;
        }
      }
    }
    return null;
  }

  // 4. Các tiện ích hỗ trợ sản phẩm
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  
  function getProductList() {
    return window.RT_PRODUCTS || (typeof PRODUCTS !== 'undefined' ? PRODUCTS : []);
  }

  function findProduct(id) {
    if (typeof findP === 'function') {
      const p = findP(id);
      if (p) return p;
    }
    const list = getProductList();
    return list.find(item => String(item.id).toLowerCase() === String(id).toLowerCase());
  }

  function getProductImageUrl(p) {
    if (typeof IMG === 'function') return IMG(p.img, 200);
    if (typeof RTStore !== 'undefined' && RTStore.imgUrl) return RTStore.imgUrl(p.img, 200);
    return p.img || '';
  }

  function formatPrice(p) {
    const fmtVn = n => (n || 0).toLocaleString('vi-VN') + 'đ';
    if (p.priceMax) return `${fmtVn(p.price)} – ${fmtVn(p.priceMax)}`;
    return fmtVn(p.price);
  }

  // Tìm kiếm sản phẩm theo từ khóa loại đồ khi AI tạm bảo trì
  function matchProductsByCategory(text) {
    const norm = removeVietnameseTones(text);
    const list = getProductList();
    if (!list.length) return [];

    let targetType = '';
    if (norm.includes('ao') || norm.includes('khoac')) targetType = 'Áo';
    else if (norm.includes('quan')) targetType = 'Quần';
    else if (norm.includes('giay')) targetType = 'Giày';
    else if (norm.includes('balo')) targetType = 'Balo';
    else if (norm.includes('gay')) targetType = 'Gậy';
    else if (norm.includes('mu') || norm.includes('non')) targetType = 'Mũ';
    else if (norm.includes('kinh')) targetType = 'Kính';

    if (!targetType) return [];
    return list.filter(p => p.type === targetType).slice(0, 3);
  }

  // 5. Render Markdown an toàn & Chèn thẻ sản phẩm tương tác
  // Hàm tạo HTML cho khối liên hệ nhân viên (dùng chung nhiều nơi)
  function buildContactStaffHTML(intro) {
    const c = (window.RENTTREK_CONFIG && window.RENTTREK_CONFIG.CONTACT) || {};
    const phone = c.PHONE || '0798138804';
    const phoneDisplay = phone.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3');
    const igUrl = c.INSTAGRAM_MSG_URL || 'https://ig.me/m/renttrek.store';
    const introText = intro || 'Câu hỏi này mình chưa có đủ thông tin để giải đáp chính xác cho bạn. Bạn có thể liên hệ trực tiếp với nhân viên RentTrek để được hỗ trợ cụ thể hơn nhé!';
    return `
      <div class="rt-contact-staff">
        <p class="rt-contact-intro">${introText}</p>
        <div class="rt-contact-btns">
          <button type="button" class="rt-contact-btn phone" onclick="(async()=>{try{await navigator.clipboard.writeText('${phone}');}catch(e){} window.location.href='tel:${phone}';})()">
            📞 Gọi / Sao chép: ${phoneDisplay}
          </button>
          <a href="${igUrl}" target="_blank" rel="noopener noreferrer" class="rt-contact-btn ig">
            📸 Nhắn Instagram @renttrek.store
          </a>
        </div>
      </div>
    `;
  }

  function renderBotContent(rawText) {
    // Kiểm tra nếu nội dung chỉ là token [CONTACT_STAFF] thuần túy
    if (rawText && rawText.trim() === '[CONTACT_STAFF]') {
      return buildContactStaffHTML('');
    }

    const productIds = [];
    
    // Phát hiện và xử lý token [CONTACT_STAFF] trong văn bản hỗn hợp
    let contactStaffHTML = '';
    let processedRaw = rawText;
    if (rawText && rawText.includes('[CONTACT_STAFF]')) {
      // Trích xuất phần văn bản trước token và tạo khối liên hệ
      const parts = rawText.split('[CONTACT_STAFF]');
      const textBefore = parts[0].trim();
      processedRaw = textBefore;
      contactStaffHTML = buildContactStaffHTML('');
    }

    const textWithHolders = processedRaw.replace(/\[PRODUCT:\s*([a-zA-Z0-9_-]+)\]/gi, (match, id) => {
      productIds.push(id.toLowerCase());
      return `%%PRODUCT_CARD_${productIds.length - 1}%%`;
    });

    let escaped = esc(textWithHolders);
    escaped = escaped.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    escaped = escaped.replace(/\*(.*?)\*/g, '<em>$1</em>');

    const lines = escaped.split('\n');
    let html = '';
    let inList = false;
    let listType = '';

    lines.forEach(line => {
      const trimmed = line.trim();
      const ulMatch = trimmed.match(/^[-*•]\s+(.*)$/);
      const olMatch = trimmed.match(/^(\d+)\.\s+(.*)$/);

      if (ulMatch) {
        if (!inList || listType !== 'ul') {
          if (inList) html += listType === 'ul' ? '</ul>' : '</ol>';
          html += '<ul>';
          inList = true;
          listType = 'ul';
        }
        html += `<li>${ulMatch[1]}</li>`;
      } else if (olMatch) {
        if (!inList || listType !== 'ol') {
          if (inList) html += listType === 'ul' ? '</ul>' : '</ol>';
          html += '<ol>';
          inList = true;
          listType = 'ol';
        }
        html += `<li>${olMatch[2]}</li>`;
      } else {
        if (inList) {
          html += listType === 'ul' ? '</ul>' : '</ol>';
          inList = false;
        }
        if (trimmed) {
          html += `<p>${trimmed}</p>`;
        }
      }
    });
    if (inList) html += listType === 'ul' ? '</ul>' : '</ol>';

    // Thay thế placeholder bằng thẻ sản phẩm
    productIds.forEach((id, index) => {
      const p = findProduct(id);
      const holder = `%%PRODUCT_CARD_${index}%%`;
      if (!p) {
        html = html.replace(holder, '');
        return;
      }

      const cardHtml = `
        <div class="rt-prod-card" data-product-id="${esc(p.id)}">
          <img class="rt-prod-thumb" src="${esc(getProductImageUrl(p))}" alt="${esc(p.name)}" loading="lazy">
          <div class="rt-prod-meta">
            <h4>${esc(p.name)}</h4>
            <div class="rt-prod-price">${esc(formatPrice(p))}<small style="font-size:11px;font-weight:400;color:var(--ink-3)"> / lượt thuê</small></div>
            <div class="rt-prod-btns">
              <button type="button" class="rt-prod-btn" data-action="view" data-id="${esc(p.id)}">Xem chi tiết</button>
              <button type="button" class="rt-prod-btn primary" data-action="add" data-id="${esc(p.id)}">+ Túi thuê</button>
            </div>
          </div>
        </div>
      `;
      html = html.replace(holder, cardHtml);
    });

    return html + contactStaffHTML;
  }

  // 6. Khởi tạo giao diện DOM của Chatbot
  function initChatbotUI() {
    if (document.getElementById('rt-chat-root')) return;

    const root = document.createElement('div');
    root.id = 'rt-chat-root';
    root.innerHTML = `
      <!-- Nút mở Chatbot -->
      <button class="rt-chat-fab" id="rt-chat-fab" aria-label="Tư vấn trekking với AI" data-hover="Chat AI">
        <span class="rt-fab-icon">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
          </svg>
        </span>
        <span class="rt-fab-text">Tư vấn AI</span>
        <span class="rt-fab-badge"></span>
      </button>

      <!-- Khung cửa sổ Chat -->
      <aside class="rt-chat-panel" id="rt-chat-panel" role="dialog" aria-modal="true" aria-label="TrekBot AI">
        <!-- Header -->
        <header class="rt-chat-header">
          <div class="rt-chat-profile">
            <div class="rt-chat-avatar">
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M4 20L10 8L14 15L17 10L21 20H4Z" stroke-linejoin="round"></path>
              </svg>
            </div>
            <div class="rt-chat-title">
              <h3>TrekBot AI</h3>
              <span>● Trực tuyến · Tư vấn đồ RentTrek</span>
            </div>
          </div>
          <div class="rt-chat-actions">
            <button class="rt-chat-btn-icon" id="rt-chat-reset" aria-label="Xoá lịch sử chat" title="Bắt đầu lại">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"></path>
                <path d="M3 3v5h5"></path>
              </svg>
            </button>
            <button class="rt-chat-btn-icon" id="rt-chat-close" aria-label="Đóng chat">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M18 6L6 18M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        </header>

        <!-- Danh sách tin nhắn -->
        <div class="rt-chat-body" id="rt-chat-body"></div>

        <!-- Khung nhập tin nhắn -->
        <footer class="rt-chat-footer">
          <form class="rt-chat-form" id="rt-chat-form">
            <input type="text" class="rt-chat-input" id="rt-chat-input" placeholder="Hỏi đồ leo núi, size, chính sách cọc, giá thuê..." autocomplete="off">
            <button type="submit" class="rt-chat-send" id="rt-chat-send" aria-label="Gửi tin nhắn">
              <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"></path>
              </svg>
            </button>
          </form>
          <div class="rt-chat-note">Dữ liệu sản phẩm thực tế từ RentTrek · Thêm ngày chỉ +20k</div>
        </footer>
      </aside>
    `;
    document.body.appendChild(root);

    const fab = document.getElementById('rt-chat-fab');
    const closeBtn = document.getElementById('rt-chat-close');
    const resetBtn = document.getElementById('rt-chat-reset');
    const form = document.getElementById('rt-chat-form');
    const body = document.getElementById('rt-chat-body');

    fab.addEventListener('click', toggleChat);
    closeBtn.addEventListener('click', () => setChatState(false));
    resetBtn.addEventListener('click', resetChat);

    form.addEventListener('submit', e => {
      e.preventDefault();
      handleUserSubmit();
    });

    body.addEventListener('click', e => {
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.dataset.action;
      const id = btn.dataset.id;
      if (action === 'view') {
        const p = findProduct(id);
        if (p && typeof openModal === 'function') {
          openModal(p);
        } else if (typeof toast === 'function') {
          toast('Không tìm thấy sản phẩm');
        }
      } else if (action === 'add') {
        const p = findProduct(id);
        if (p) {
          const chosenSize = (p.sizes && p.sizes[0]) || 'Freesize';
          if (typeof bag !== 'undefined' && Array.isArray(bag)) {
            bag.push({ id: p.id, size: chosenSize, days: 0 });
            if (typeof save === 'function') save();
            if (typeof renderBag === 'function') renderBag();
            if (typeof toast === 'function') toast(`Đã thêm “${p.name}” vào túi thuê`);
          }
        }
      }
    });

    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && chatOpen) setChatState(false);
    });

    if (!messages.length) {
      showWelcomeMessage();
    } else {
      renderAllMessages();
    }
  }

  // 7. Bật / Tắt Chat Panel
  function setChatState(open) {
    chatOpen = open;
    const panel = document.getElementById('rt-chat-panel');
    const fab = document.getElementById('rt-chat-fab');
    if (!panel || !fab) return;

    if (chatOpen) {
      panel.classList.add('open');
      fab.style.display = 'none';
      setTimeout(() => document.getElementById('rt-chat-input')?.focus(), 200);
      scrollChatToBottom();
    } else {
      panel.classList.remove('open');
      fab.style.display = 'inline-flex';
    }
  }

  function toggleChat() {
    setChatState(!chatOpen);
  }

  function scrollChatToBottom() {
    const body = document.getElementById('rt-chat-body');
    if (body) {
      requestAnimationFrame(() => {
        body.scrollTop = body.scrollHeight;
      });
    }
  }

  // 8. Tin nhắn chào mừng ban đầu
  function showWelcomeMessage() {
    const welcomeText = `Chào bạn! Mình là **TrekBot** – trợ lý tư vấn của RentTrek 🏔️

Bạn cần tìm thông tin gì cho chuyến đi? Bạn có thể chọn câu hỏi gợi ý nhanh hoặc nhắn trực tiếp cho mình nhé:`;

    messages = [
      {
        role: 'bot',
        content: welcomeText,
        time: getCurrentTime(),
        chips: [
          'Chính sách cọc & thuê',
          'Cách thức thuê đồ',
          'Bảng giá thuê đồ',
          'Sao chép số: 0798 138 804'
        ]
      }
    ];
    saveHistory();
    renderAllMessages();
  }

  function getCurrentTime() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function saveHistory() {
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(messages));
    } catch (e) {}
  }

  function resetChat() {
    if (confirm('Bạn có muốn bắt đầu cuộc trò chuyện mới không?')) {
      messages = [];
      sessionStorage.removeItem(SESSION_KEY);
      chatSessionId = newChatSessionId();
      try { sessionStorage.setItem(CHAT_SESSION_ID_KEY, chatSessionId); } catch (_e) {}
      showWelcomeMessage();
    }
  }

  function renderAllMessages() {
    const body = document.getElementById('rt-chat-body');
    if (!body) return;
    body.innerHTML = '';

    messages.forEach((msg, idx) => {
      appendMessageToDOM(msg, idx === messages.length - 1);
    });
    scrollChatToBottom();
  }

  function appendMessageToDOM(msg, isLatest = false) {
    const body = document.getElementById('rt-chat-body');
    if (!body) return;

    const el = document.createElement('div');
    el.className = `rt-msg ${msg.role}`;

    let innerContent = '';
    if (msg.role === 'bot') {
      innerContent = renderBotContent(msg.content);
      if (msg.chips && msg.chips.length > 0 && isLatest) {
        innerContent += `
          <div class="rt-quick-prompts">
            ${msg.chips.map(c => `<button type="button" class="rt-chip" data-chip="${esc(c)}">${esc(c)}</button>`).join('')}
          </div>
        `;
      }
    } else {
      innerContent = `<p>${esc(msg.content)}</p>`;
    }

    el.innerHTML = `
      <div class="rt-msg-bubble">${innerContent}</div>
      <div class="rt-msg-time">${esc(msg.time || getCurrentTime())}</div>
    `;

    el.querySelectorAll('[data-chip]').forEach(chipBtn => {
      chipBtn.addEventListener('click', async () => {
        const text = chipBtn.dataset.chip;
        if (text.includes('Sao chép số') || text.includes('0798 138 804')) {
          if (window.RTContact) {
            await window.RTContact.copyPhone();
          }
          const confirmMsg = {
            role: 'bot',
            content: `Đã sao chép số liên hệ **0798 138 804** vào bộ nhớ tạm! Bạn có thể dán vào ô tìm kiếm Zalo hoặc gọi trực tiếp nhé.`,
            time: getCurrentTime(),
            chips: ['Gọi hotline: 0798 138 804', 'Instagram shop', 'Chính sách cọc & thuê']
          };
          messages.push(confirmMsg);
          saveHistory();
          appendMessageToDOM(confirmMsg, true);
          scrollChatToBottom();
          return;
        }
        if (text.includes('Gọi hotline') || text.includes('Gọi shop')) {
          const c = (window.RENTTREK_CONFIG && window.RENTTREK_CONFIG.CONTACT) || {};
          window.location.href = `tel:${c.PHONE || '0798138804'}`;
          return;
        }
        if (text.includes('Instagram')) {
          const c = (window.RENTTREK_CONFIG && window.RENTTREK_CONFIG.CONTACT) || {};
          window.open(c.INSTAGRAM_URL || 'https://www.instagram.com/renttrek.store', '_blank', 'noopener');
          return;
        }
        sendUserMessage(text);
      });
    });

    body.appendChild(el);
  }

  function showTypingIndicator() {
    const body = document.getElementById('rt-chat-body');
    if (!body || document.getElementById('rt-typing-indicator')) return;

    const typing = document.createElement('div');
    typing.id = 'rt-typing-indicator';
    typing.className = 'rt-typing';
    typing.innerHTML = '<span></span><span></span><span></span>';
    body.appendChild(typing);
    scrollChatToBottom();
  }

  function removeTypingIndicator() {
    const typing = document.getElementById('rt-typing-indicator');
    if (typing) typing.remove();
  }

  // 9. Xử lý Gửi Tin Nhắn (Phân tầng FAQ -> Gemini AI -> Smart Fallback)
  function handleUserSubmit() {
    const input = document.getElementById('rt-chat-input');
    const text = input.value.trim();
    if (!text || isSending) return;
    input.value = '';
    sendUserMessage(text);
  }

  async function sendUserMessage(text) {
    if (!text || isSending) return;
    isSending = true;

    const sendBtn = document.getElementById('rt-chat-send');
    if (sendBtn) sendBtn.disabled = true;

    // 1. Ghi nhận tin nhắn người dùng
    const userMsg = { role: 'user', content: text, time: getCurrentTime() };
    messages.push(userMsg);
    saveHistory();
    appendMessageToDOM(userMsg);
    scrollChatToBottom();

    // 2. TẦNG 1: Kiểm tra FAQ Cục Bộ (Phản hồi tức thì, 0 phụ thuộc mạng hay AI API)
    const matchedFaq = matchLocalFAQ(text);
    if (matchedFaq) {
      showTypingIndicator();
      setTimeout(() => {
        removeTypingIndicator();
        const botFaqMsg = {
          role: 'bot',
          content: matchedFaq.response,
          time: getCurrentTime(),
          chips: matchedFaq.chips || []
        };
        messages.push(botFaqMsg);
        saveHistory();
        appendMessageToDOM(botFaqMsg, true);
        scrollChatToBottom();
        isSending = false;
        if (sendBtn) sendBtn.disabled = false;
        document.getElementById('rt-chat-input')?.focus();
      }, 250);
      return;
    }

    // 3. TẦNG 2: Gọi Gemini AI qua Supabase Edge Function cho câu hỏi tư vấn
    showTypingIndicator();

    const apiMessages = messages.map(m => ({
      role: m.role === 'user' ? 'user' : 'assistant',
      content: m.content
    }));

    let aiSuccess = false;
    let aiReply = '';

    if (EDGE_FUNC_URL) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 95000); // Cho n8n AI Agent + sub-workflows thời gian xử lý tối đa 95s

        const res = await fetch(EDGE_FUNC_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(EDGE_FUNC_KEY ? { 'apikey': EDGE_FUNC_KEY } : {}),
            ...(EDGE_FUNC_KEY && EDGE_FUNC_KEY.startsWith('eyJ')
              ? { 'Authorization': `Bearer ${EDGE_FUNC_KEY}` }
              : {})
          },
          body: JSON.stringify({ messages: apiMessages, sessionId: chatSessionId }),
          signal: controller.signal
        });
        clearTimeout(timeoutId);

        if (res.ok) {
          const data = await res.json();
          if (data && data.reply) {
            aiSuccess = true;
            aiReply = data.reply;
          } else {
            console.warn('[TrekBot] Phản hồi không có trường reply:', data);
          }
        } else {
          console.warn('[TrekBot] Edge Function trả lỗi HTTP:', res.status, EDGE_FUNC_URL);
        }
      } catch (e) {
        console.warn('[TrekBot] Không gọi được AI:', e?.name || e, EDGE_FUNC_URL);
        aiSuccess = false;
      }
    }

    removeTypingIndicator();

    // 4. Nếu AI phản hồi thành công
    if (aiSuccess && aiReply) {
      const botMsg = {
        role: 'bot',
        content: aiReply,
        time: getCurrentTime(),
        chips: [
          'Chính sách cọc & hoàn cọc',
          'Cách thức thuê online',
          'Xem thêm phụ kiện khác'
        ]
      };
      messages.push(botMsg);
      saveHistory();
      appendMessageToDOM(botMsg, true);
      scrollChatToBottom();
      isSending = false;
      if (sendBtn) sendBtn.disabled = false;
      document.getElementById('rt-chat-input')?.focus();
      return;
    }

    // 5. TẦNG 3: FALLBACK THÔNG MINH KHI AI CHƯA SẴN SÀNG (Tuyệt đối không hiện lỗi kỹ thuật "Failed to fetch")
    const matchedProducts = matchProductsByCategory(text);
    let fallbackText = '';

    if (matchedProducts.length > 0) {
      fallbackText = `Dưới đây là một số mẫu **${esc(matchedProducts[0].type)}** thực tế đang có sẵn tại RentTrek cho chuyến đi của bạn:\n\n` +
        matchedProducts.map(p => `[PRODUCT:${p.id}]`).join('\n') +
        `\n\n*Bạn có thể bấm **Xem chi tiết** để thử size hoặc bấm **+ Túi thuê**. Nếu cần tư vấn thêm về cung đường hoặc size vừa người, bạn nhắn Zalo shop hỗ trợ ngay nhé!*`;
    } else {
      fallbackText = `Cảm ơn bạn đã nhắn tin cho RentTrek! 🏔️\n\nHiện tại hệ thống AI tư vấn tự động đang trong quá trình nâng cấp kết nối dữ liệu. Bạn có thể xem nhanh các thông tin chính thức sau:\n\n• **Đặt cọc**: Linh hoạt bằng CCCD bản gốc hoặc tiền mặt, hoàn cọc 100% sau khi trả đồ.\n• **Thời gian trả đồ**: Trước 22h00, đồ dùng xong không cần tự giặt.\n• **Thuê thêm ngày**: Cố định chỉ **+20.000đ / ngày / món**.\n\nĐể được tư vấn đồ chuẩn nhất cho cung đường sắp tới (*Lảo Thẩn, Fansipan, Tà Xùa...*), bạn hãy liên hệ trực tiếp qua Zalo hoặc Hotline nhé!`;
    }

    const fallbackMsg = {
      role: 'bot',
      content: fallbackText,
      time: getCurrentTime(),
      chips: [
        'Sao chép số: 0798 138 804',
        'Gọi hotline: 0798 138 804',
        'Chính sách cọc & thuê',
        'Bảng giá thuê đồ'
      ]
    };
    messages.push(fallbackMsg);
    saveHistory();
    appendMessageToDOM(fallbackMsg, true);
    scrollChatToBottom();

    isSending = false;
    if (sendBtn) sendBtn.disabled = false;
    document.getElementById('rt-chat-input')?.focus();
  }

  // 10. Khởi chạy khi DOM sẵn sàng
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initChatbotUI);
  } else {
    initChatbotUI();
  }
})();
