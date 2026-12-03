# RentTrek


RentTrek là dự án cho thuê trang thiết bị trekking và outdoor.


## Dashboard Digital Marketing


Báo cáo theo dõi hiệu suất TikTok, Instagram và lưu lượng truy cập website qua Google Analytics 4 trong kỳ 01–28/11/2026.


[Xem dashboard RentTrek trên Looker Studio](https://datastudio.google.com/u/0/reporting/4732f668-b907-4c6f-8191-682f73b3a039/page/r4MEG)



## Workflow n8n

| Nhóm | Workflow | Chức năng |
|---|---|---|
| Đo lường và báo cáo | [01 · Social Media Data Integration](n8n/01-social-media-data-integration.json) | Tổng hợp dữ liệu hiệu suất mạng xã hội từ Google Sheets. |
| Đo lường và báo cáo | [03 · Google Analytics Integration](n8n/03-google-analytics-integration.json) | Lấy dữ liệu GA4 và tổng hợp chỉ số website. |
| Đo lường và báo cáo | [04 · Integrated Marketing Report](n8n/04-integrated-marketing-report.json) | Tổng hợp dữ liệu Social Media và GA4 thành báo cáo marketing. |
| Chatbot | [02 · AI Customer Service Chatbot link web](n8n/02-ai-customer-service-chatbot-link-web.json) | Nhận câu hỏi từ website và điều phối các kỹ năng TrekBot để trả lời khách. |
| Kỹ năng TrekBot | [SK01 · Product Discovery](n8n/sk01-product-discovery.json) | Tìm sản phẩm theo nhu cầu của khách. |
| Kỹ năng TrekBot | [SK02 · Trekking Gear Recommendation](n8n/sk02-trekking-gear-recommendation.json) | Gợi ý thiết bị phù hợp với chuyến đi. |
| Kỹ năng TrekBot | [SK03 · Rental Pricing & Budget](n8n/sk03-rental-pricing-budget.json) | Tư vấn giá thuê và ngân sách. |
| Kỹ năng TrekBot | [SK04 · Rental Policy & FAQ](n8n/sk04-rental-policy-faq.json) | Trả lời về chính sách thuê và các câu hỏi thường gặp. |
| Kỹ năng TrekBot | [SK05 · Rental Availability Checking](n8n/sk05-rental-availability-checking.json) | Hỗ trợ kiểm tra khả năng thuê thiết bị. |
| Kỹ năng TrekBot | [SK06 · Rental Cart & Booking Support](n8n/sk06-rental-cart-booking-support.json) | Hướng dẫn khách về giỏ thuê và đặt thuê. |
| Kỹ năng TrekBot | [SK07 · Customer Support & Human Handoff](n8n/sk07-customer-support-human-handoff.json) | Hỗ trợ khách hàng và chuyển tiếp cho nhân viên khi cần. |

Các tệp JSON là bản xuất tại thời điểm tải lên GitHub. Khi workflow thay đổi trên n8n, nhóm cần xuất lại và cập nhật tệp tương ứng.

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
