# Workflow n8n của RentTrek

Thư mục gồm các workflow tích hợp dữ liệu marketing, báo cáo GA4, chatbot và các workflow kỹ năng. Hai file tích hợp GitHub, Playwright và Supabase đã có trong repo được giữ riêng.

| Workflow | Số node |
|---|---:|
| [01 - Social Media Data Integration](01-social-media-data-integration-ban-trong.json) | 0 |
| [01 - Social Media Data Integration](01-social-media-data-integration.json) | 13 |
| [02 - AI Customer Service Chatbot link web](02-ai-customer-service-chatbot-link-web.json) | 15 |
| [02 - AI Customer Service Chatbot - Optimized TEST](02-ai-customer-service-chatbot-optimized-test.json) | 31 |
| [03 - Google Analytics Integration](03-google-analytics-integration.json) | 11 |
| [04 - Integrated Marketing Report](04-integrated-marketing-report.json) | 10 |
| [SK01 - Product Discovery](sk01-product-discovery.json) | 3 |
| [SK02 - Trekking Gear Recommendation](sk02-trekking-gear-recommendation.json) | 2 |
| [SK03 - Rental Pricing & Budget](sk03-rental-pricing-budget.json) | 3 |
| [SK04 – Rental Policy & FAQ](sk04-rental-policy-faq.json) | 3 |
| [SK05 – Rental Availability Checking](sk05-rental-availability-checking.json) | 2 |
| [SK06 – Rental Cart & Booking Support](sk06-rental-cart-booking-support.json) | 2 |
| [SK07 – Customer Support & Human Handoff](sk07-customer-support-human-handoff.json) | 2 |

Bản Social Media có 0 node là workflow trống cùng tên trong workspace. Bản chatbot có chữ TEST là bản thử nghiệm.

Khi import sang workspace khác, chọn lại credentials, Google Sheets, GA4, bảng dữ liệu và các workflow kỹ năng được gọi. Cấu hình lại webhook trước khi kích hoạt chatbot. Các bản xuất để ở trạng thái tắt.
