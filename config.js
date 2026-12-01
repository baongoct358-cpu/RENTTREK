// Cấu hình kết nối Supabase cho RentTrek.
// Điền 2 giá trị lấy ở Supabase → Project Settings → API (xem HUONG-DAN.md).
// Để trống cả hai = chế độ DEMO: dữ liệu chỉ lưu trong trình duyệt đang mở.
window.RENTTREK_CONFIG = {
  SUPABASE_URL: 'https://vhacolflnoavgriywsmv.supabase.co',
  SUPABASE_ANON_KEY: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZoYWNvbGZsbm9hdmdyaXl3c212Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTIzODQ4NzAsImV4cCI6MjEwNzk2MDg3MH0.3em7kwsAw3AYmXaStOxZX4Km-oRA7SPxInYN4GIOUdY', // khóa "anon public" (được phép để công khai)
  BUCKET: 'products',    // tên kho ảnh trong Supabase Storage

  // Edge Function Chatbot AI (project RENTTREK trên Supabase kết nối n8n)
  CHATBOT_FUNCTION_URL: 'https://qckwvxmyyhekfutyttcp.supabase.co/functions/v1/renttrek-chat',
  CHATBOT_PUBLIC_KEY: 'sb_publishable__D5idrSOkqfk2vpl6y6TiA_qCf3KCiJ',

  // =========================================================================
  // THÔNG TIN LIÊN HỆ TẬP TRUNG CỦA RENTTREK
  // Toàn bộ website (Header, Footer, Túi thuê, Chatbot) đều dùng chung cấu hình này.
  // =========================================================================
  CONTACT: {
    PHONE: '0798138804',
    PHONE_DISPLAY: '0798 138 804',
    
    // Link Zalo chính thức (Zalo Official Account hoặc Link Zalo cá nhân đã xác minh).
    // - Khi chưa có link Zalo xác nhận: Để null hoặc ''
    //   -> Hệ thống tự động chuyển sang chế độ an toàn: "Sao chép số liên hệ: 0798 138 804",
    //      tuyệt đối KHÔNG chuyển hướng tới tài khoản không tồn tại.
    // - Khi có link Zalo chính thức do chủ shop cung cấp: Chỉ cần dán vào đây (VD: 'https://zalo.me/oa-id').
    ZALO_URL: null,

    // Kênh Instagram chính thức
    INSTAGRAM_URL: 'https://www.instagram.com/renttrek.store',
    INSTAGRAM_HANDLE: '@renttrek.store',
    INSTAGRAM_MSG_URL: 'https://ig.me/m/renttrek.store'
  }
};
