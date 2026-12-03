# RentTrek


RentTrek là dự án cho thuê trang thiết bị trekking và outdoor.


## Dashboard Digital Marketing


Báo cáo theo dõi hiệu suất TikTok, Instagram và lưu lượng truy cập website qua Google Analytics 4 trong kỳ 01–28/11/2026.


[Xem dashboard RentTrek trên Looker Studio](https://datastudio.google.com/u/0/reporting/4732f668-b907-4c6f-8191-682f73b3a039/page/r4MEG)



## Workflow n8n

[Xem danh sách và file JSON của các workflow RentTrek](n8n/README.md).


## Hồ sơ nộp bài tập lớn

### 1. AI Prompt Engineering

- **Dashboard Looker Studio:** [Tổng hợp 7 vòng prompt thiết kế và phân tích Dashboard RentTrek](AI-PROMPTS-DASHBOARD.md).

- **AI Agent TrekBot:** xem cấu hình prompt trong [workflow chatbot RentTrek](n8n/02-ai-customer-service-chatbot-link-web.json) và tài liệu [hướng dẫn tích hợp chatbot](HUONG-DAN-CHATBOT.md).
- **Website:** xem [hướng dẫn dự án](HUONG-DAN.md) và [mã nguồn trang chủ](index.html). Prompt gốc dùng để xây website chưa có trong hồ sơ này.

### 2. Bộ AI Skills dùng trong bài tập lớn

| Mã | Kỹ năng |
|---|---|
| SK01 | [Tìm sản phẩm](n8n/sk01-product-discovery.json) |
| SK02 | [Gợi ý thiết bị trekking](n8n/sk02-trekking-gear-recommendation.json) |
| SK03 | [Tư vấn giá thuê và ngân sách](n8n/sk03-rental-pricing-budget.json) |
| SK04 | [Chính sách thuê và câu hỏi thường gặp](n8n/sk04-rental-policy-faq.json) |
| SK05 | [Kiểm tra thiết bị còn cho thuê](n8n/sk05-rental-availability-checking.json) |
| SK06 | [Hỗ trợ giỏ thuê và đặt thuê](n8n/sk06-rental-cart-booking-support.json) |
| SK07 | [Hỗ trợ khách hàng và chuyển tiếp cho nhân viên](n8n/sk07-customer-support-human-handoff.json) |

### 3. Dữ liệu và báo cáo hệ sinh thái

- **TikTok, Instagram và Website:** [Dashboard RentTrek trên Looker Studio](https://datastudio.google.com/u/0/reporting/4732f668-b907-4c6f-8191-682f73b3a039/page/r4MEG), kỳ 01–28/11/2026.
- **Quy trình tổng hợp:** [Dữ liệu Social Media](n8n/01-social-media-data-integration.json), [tích hợp GA4](n8n/03-google-analytics-integration.json) và [báo cáo Marketing tổng hợp](n8n/04-integrated-marketing-report.json).
