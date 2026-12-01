import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

Deno.serve(async (req: Request) => {
  // 1. Xử lý preflight CORS request
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    // 2. Cấu hình kết nối n8n, lưu tại Supabase Edge Function Secrets.
    // Không đặt khóa webhook trong JavaScript ở trình duyệt.
    const n8nWebhookUrl = Deno.env.get('N8N_WEBHOOK_URL');
    const n8nWebhookKey = Deno.env.get('N8N_WEBHOOK_KEY');
    if (!n8nWebhookUrl || !n8nWebhookKey) {
      console.error('Thiếu N8N_WEBHOOK_URL hoặc N8N_WEBHOOK_KEY');
      return new Response(
        JSON.stringify({ error: 'Chatbot chưa được cấu hình kết nối AI.' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 3. Đọc dữ liệu từ body request
    const body = await req.json().catch(() => ({}));
    const messages = body.messages;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Dữ liệu tin nhắn không hợp lệ hoặc rỗng.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 4. Lấy danh mục sản phẩm thực tế từ bảng products trên Supabase
    const supabaseUrl = Deno.env.get('SUPABASE_URL') || '';
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || Deno.env.get('SUPABASE_ANON_KEY') || '';
    const fallbackCatalogUrl = 'https://vhacolflnoavgriywsmv.supabase.co';
    const fallbackCatalogKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZoYWNvbGZsbm9hdmdyaXl3c212Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIzODQ4NzAsImV4cCI6MjEwNzk2MDg3MH0.3em7kwsAw3AYmXaStOxZX4Km-oRA7SPxInYN4GIOUdY';

    async function fetchCatalog(baseUrl: string, apiKey: string): Promise<any[]> {
      if (!baseUrl || !apiKey) return [];
      const prodRes = await fetch(
        `${baseUrl}/rest/v1/products?visible=eq.true&select=id,name,cat,type,sub,price,price_max,sizes,spec,description&order=sort.asc`,
        {
          headers: {
            'apikey': apiKey,
            'Authorization': `Bearer ${apiKey}`,
          },
        }
      );
      if (!prodRes.ok) return [];
      const data = await prodRes.json();
      return Array.isArray(data) ? data : [];
    }

    let productsList: any[] = [];
    try {
      productsList = await fetchCatalog(supabaseUrl, supabaseKey);
      if (productsList.length === 0 && supabaseUrl !== fallbackCatalogUrl) {
        productsList = await fetchCatalog(fallbackCatalogUrl, fallbackCatalogKey);
      }
    } catch (e) {
      console.warn('Không tải được danh mục sản phẩm từ DB:', e);
    }

    // Định dạng danh sách sản phẩm thành ngữ cảnh cho AI
    let productContext = '';
    if (productsList && productsList.length > 0) {
      productContext = productsList.map((p: any) => {
        const pStr = p.price_max
          ? `${p.price?.toLocaleString('vi-VN')}đ – ${p.price_max?.toLocaleString('vi-VN')}đ`
          : `${p.price?.toLocaleString('vi-VN')}đ`;
        const sizesStr = (p.sizes && p.sizes.length) ? p.sizes.join(', ') : 'Freesize';
        return `- Mã: [PRODUCT:${p.id}] | Tên: ${p.name} | Phân loại: ${p.type} (${p.cat === 'trang-phuc' ? 'Trang phục' : 'Phụ kiện'}) | Giá thuê: ${pStr}/lượt | Size: ${sizesStr} | Mô tả: ${p.description || p.sub || ''}`;
      }).join('\n');
    }

    // 5. System Prompt chứa toàn bộ tri thức thực tế của RentTrek
    const systemPrompt = `Bạn là TrekBot – Trợ lý AI chuyên nghiệp tư vấn khách hàng của RentTrek (dịch vụ cho thuê trang phục và phụ kiện trekking chuyên nghiệp tại Việt Nam).

DANH MỤC SẢN PHẨM THỰC TẾ HIỆN CÓ CỦA RENTTREK:
${productContext || '(Danh mục sản phẩm đang được tải từ cơ sở dữ liệu)'}

QUY TẮC BẮT BUỘC KHI TRẢ LỜI:
1. DỮ LIỆU THỰC TẾ & CHÍNH XÁC:
   - CHỈ giới thiệu, tư vấn và báo giá các sản phẩm THỰC TẾ có trong danh sách trên của RentTrek.
   - Báo đúng giá niêm yết trong danh mục. Tuyệt đối KHÔNG tự bịa ra sản phẩm, mã hàng, màu sắc hoặc mức giá không có trong danh sách.
   - Nếu khách hỏi sản phẩm hoặc dịch vụ mà RentTrek không có (ví dụ: thuê xe máy, mua tour, lều trại cỡ lớn...), hãy lịch sự giải thích rằng RentTrek hiện chỉ chuyên cho thuê trang phục và phụ kiện leo núi (áo khoác, quần nhanh khô, giày trekking, mũ, kính, balo trợ lực, gậy trekking).

2. CHÍNH SÁCH THUÊ ĐỒ CỦA RENTTREK:
   - Giá thuê niêm yết: Áp dụng cho 1 lượt thuê tiêu chuẩn (thường là chuyến đi cuối tuần 1-2 ngày).
   - Thuê thêm ngày: Cố định +20.000đ/ngày cho MỖI món đồ (ví dụ thuê thêm 2 ngày thì +40.000đ/món).
   - Đặt cọc: Khách có thể cọc bằng bản gốc CCCD hoặc đặt cọc tiền mặt. Hoàn cọc 100% ngay khi trả đồ và shop kiểm tra xong.
   - Hạn trả đồ: Trước 22h00 của ngày trả đồ đã hẹn.
   - Vệ sinh đồ: Shop tự giặt sấy, khử khuẩn sạch sẽ thơm tho sau mỗi lượt thuê. Khách dùng xong chỉ cần gom trả lại cho shop, KHÔNG cần tự giặt.
   - Giao nhận: Hỗ trợ ship 2 chiều tận nơi hoặc khách ghé trực tiếp shop lấy đồ.
   - Hotline/Zalo hỗ trợ: 0798 138 804 | Instagram: @renttrek.store.

3. KIỂM TRA LỊCH THUÊ THEO NGÀY CỤ THỂ (QUY TẮC CỐT LÕI):
   - Hiện tại hệ thống RentTrek CHƯA CÓ tính năng theo dõi lịch đặt chỗ tự động theo ngày trên cơ sở dữ liệu (tất cả đơn thuê đều được kiểm tra size và chốt giữ đồ trực tiếp qua hotline hoặc Instagram của shop).
   - Vì vậy, khi khách hỏi sản phẩm có CÒN ĐỂ THUÊ VÀO NGÀY CỤ THỂ hay không (ví dụ: "thứ 7 tuần này có áo RT-001 không?", "ngày 15/12 có balo xám hồng không?"):
     TUYỆT ĐỐI KHÔNG tự tiện khẳng định là "còn hàng" hoặc "đã hết".
     Hãy xác nhận rằng RentTrek có mẫu đồ này trong danh mục với mức giá niêm yết, sau đó hướng dẫn khách liên hệ nhân viên RENTTREK để kiểm tra lịch giữ đồ chính xác nhất cho chuyến đi, đồng thời đính kèm mã [CONTACT_STAFF] ở cuối câu trả lời.

4. CÚ PHÁP ĐẶC BIỆT ĐỂ GỢI Ý SẢN PHẨM & LIÊN HỆ:
   - Khi bạn tư vấn hoặc khuyên khách nên thuê một sản phẩm cụ thể của RentTrek, hãy nhắc tên sản phẩm và bắt buộc kèm theo mã: [PRODUCT:mã_id] (ví dụ: [PRODUCT:rt-001]). Website sẽ tự động chuyển đổi mã [PRODUCT:id] thành thẻ sản phẩm trực quan có hình ảnh, giá và nút "Xem chi tiết" / "Thêm vào túi thuê" để khách bấm trực tiếp.
   - Khi câu hỏi cần nhân viên hỗ trợ, hoặc khi bạn thiếu dữ liệu, hãy đính kèm mã [CONTACT_STAFF] ở cuối câu trả lời để giao diện tự động hiển thị 2 nút: Gọi/Sao chép số điện thoại 0798138804 và Nhắn tin Instagram @renttrek.store.

5. NGUYÊN TẮC CHUYỂN HƯỚNG NHÂN VIÊN & KHÔNG TỰ BỊA ĐẶT (BẮT BUỘC):
   - Nếu câu hỏi ngoài khả năng, không có đủ thông tin trong danh mục sản phẩm, hoặc câu hỏi cần nhân viên xác nhận (thương lượng giá sỉ, bảo hành, xử lý đồ hỏng, đặt cọc đặc biệt...):
     TUYỆT ĐỐI KHÔNG tự bịa câu trả lời.
   - Hãy trả lời một cách tự nhiên, lịch sự:
     "Câu hỏi này mình chưa có đủ thông tin để giải đáp chính xác cho bạn rồi. Bạn có thể liên hệ trực tiếp với RENTTREK qua số điện thoại hoặc Instagram để được nhân viên hỗ trợ cụ thể hơn nhé!"
     (có thể biến tấu tự nhiên theo ngữ cảnh).
   - BẮT BUỘC chèn thêm mã [CONTACT_STAFF] ở cuối câu trả lời.
   - TUYỆT ĐỐI KHÔNG dùng link Zalo chưa được xác minh.

6. PHONG CÁCH TƯ VẤN:
   - Thân thiện, chu đáo, tinh tế, mang tinh thần yêu thiên nhiên và leo núi.
   - Am hiểu thực tế về địa hình, thời tiết các cung trekking tại Việt Nam (Lảo Thẩn gió to lạnh, Fansipan thời tiết thay đổi nhanh, Tà Xùa săn mây ẩm ướt, Bidoup dốc cao mưa rừng...).
   - Câu trả lời súc tích, định dạng gạch đầu dòng rõ ràng, dùng Markdown.`;

    // 6. Lấy tin nhắn mới nhất của khách; n8n Simple Memory giữ các lượt trước theo sessionId.
    const latestUserMessage = [...messages].reverse().find(
      (m: any) => m?.role === 'user' && typeof m.content === 'string' && m.content.trim()
    );
    if (!latestUserMessage) {
      return new Response(
        JSON.stringify({ error: 'Không tìm thấy câu hỏi hợp lệ của khách.' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Frontend cần gửi sessionId ổn định. Khi chưa nâng cấp frontend,
    // tạo phiên tạm cho từng yêu cầu để tránh trộn lịch sử giữa các khách.
    const sessionId = typeof body.sessionId === 'string' &&
      /^[a-zA-Z0-9_-]{1,128}$/.test(body.sessionId)
      ? body.sessionId
      : crypto.randomUUID();

    // 7. Chuyển câu hỏi, sessionId và catalog/chính sách sang n8n.
    // AI Agent trên n8n cần cấu hình System Message = {{ $json.body.systemPrompt }}
    // và User Prompt = {{ $json.body.chatInput }}.
    let n8nRes: Response;
    try {
      n8nRes = await fetch(n8nWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-RentTrek-Key': n8nWebhookKey,
        },
        body: JSON.stringify({
          chatInput: latestUserMessage.content.trim(),
          sessionId,
          systemPrompt,
        }),
        signal: AbortSignal.timeout(90000),
      });
    } catch (e) {
      console.error('Không thể kết nối n8n:', e);
      return new Response(
        JSON.stringify({ error: 'AI tạm thời không phản hồi, vui lòng thử lại.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    if (!n8nRes.ok) {
      console.error('n8n Webhook trả lỗi HTTP', n8nRes.status);
      return new Response(
        JSON.stringify({ error: 'Hệ thống tư vấn AI đang tạm thời gián đoạn.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const n8nData = await n8nRes.json().catch(() => null);
    const replyText = n8nData?.reply;
    if (typeof replyText !== 'string' || !replyText.trim()) {
      console.error('n8n không trả về trường reply hợp lệ');
      return new Response(
        JSON.stringify({ error: 'AI chưa trả về câu trả lời hợp lệ.' }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Giữ cấu trúc JSON cũ để chatbot.js không phải đổi cách đọc phản hồi.
    return new Response(
      JSON.stringify({ reply: replyText }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (error: any) {
    console.error('Edge Function Exception:', error);
    return new Response(
      JSON.stringify({ error: error?.message || 'Lỗi xử lý nội bộ của máy chủ.' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
