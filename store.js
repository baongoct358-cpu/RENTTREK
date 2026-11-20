// Lớp dữ liệu dùng chung cho trang chính (index.html) và trang quản trị (admin.html).
// Có Supabase trong config.js → đọc/ghi Supabase. Không có → chế độ demo lưu trong trình duyệt.
(() => {
  const U = 'https://images.unsplash.com/photo-';
  const ux = id => `${U}${id}?auto=format&fit=crop&q=75`;

  // Dữ liệu mẫu ban đầu (cũng là nội dung của supabase/setup.sql)
  const DEFAULT_PRODUCTS = [
  {
    "id": "rt-001",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking đỏ – RT-001",
    "sub": "Màu Đỏ · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-001.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Đỏ"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 10,
    "visible": true
  },
  {
    "id": "rt-002",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking đen – RT-002",
    "sub": "Màu Đen · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-002.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Đen"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 20,
    "visible": true
  },
  {
    "id": "rt-003",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh ngọc – RT-003",
    "sub": "Màu Xanh ngọc · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-003.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh ngọc"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 30,
    "visible": true
  },
  {
    "id": "rt-004",
    "cat": "phu-kien",
    "type": "Balo",
    "name": "Balo trekking xám / hồng – RT-004",
    "sub": "Màu Xám / hồng · Thêm ngày +20K/ngày",
    "price": 160000,
    "priceMax": null,
    "img": "images/products/RT-004.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Balo trekking trợ lực, nhiều ngăn tiện lợi.",
    "spec": [
      [
        "Màu sắc",
        "Xám / hồng"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 40,
    "visible": true
  },
  {
    "id": "rt-005",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh dương – RT-005",
    "sub": "Màu Xanh dương · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-005.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh dương"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 50,
    "visible": true
  },
  {
    "id": "rt-006",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking vàng mù tạt – RT-006",
    "sub": "Màu Vàng mù tạt · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-006.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Vàng mù tạt"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 60,
    "visible": true
  },
  {
    "id": "rt-007",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking đen – RT-007",
    "sub": "Màu Đen · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-007.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Đen"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 70,
    "visible": true
  },
  {
    "id": "rt-008",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking vàng – RT-008",
    "sub": "Màu Vàng · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-008.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Vàng"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 80,
    "visible": true
  },
  {
    "id": "rt-009",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh ngọc – RT-009",
    "sub": "Màu Xanh ngọc · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-009.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh ngọc"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 90,
    "visible": true
  },
  {
    "id": "rt-010",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking đỏ – RT-010",
    "sub": "Màu Đỏ · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-010.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Đỏ"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 100,
    "visible": true
  },
  {
    "id": "rt-011",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh lá nhạt – RT-011",
    "sub": "Màu Xanh lá nhạt · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-011.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh lá nhạt"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 110,
    "visible": true
  },
  {
    "id": "rt-012",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking đen – RT-012",
    "sub": "Màu Đen · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-012.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Đen"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 120,
    "visible": true
  },
  {
    "id": "rt-013",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking be xám – RT-013",
    "sub": "Màu Be xám · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-013.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Be xám"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 130,
    "visible": true
  },
  {
    "id": "rt-014",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh turquoise – RT-014",
    "sub": "Màu Xanh turquoise · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-014.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh turquoise"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 140,
    "visible": true
  },
  {
    "id": "rt-015",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking trắng / đen – RT-015",
    "sub": "Màu Trắng / đen · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-015.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Trắng / đen"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 150,
    "visible": true
  },
  {
    "id": "rt-016",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xám sáng – RT-016",
    "sub": "Màu Xám sáng · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-016.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xám sáng"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 160,
    "visible": true
  },
  {
    "id": "rt-017",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh rêu nhạt – RT-017",
    "sub": "Màu Xanh rêu nhạt · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-017.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh rêu nhạt"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 170,
    "visible": true
  },
  {
    "id": "rt-018",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh lá non – RT-018",
    "sub": "Màu Xanh lá non · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-018.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh lá non"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 180,
    "visible": true
  },
  {
    "id": "rt-019",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking cam – RT-019",
    "sub": "Màu Cam · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-019.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Cam"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 190,
    "visible": true
  },
  {
    "id": "rt-020",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking tím nhạt – RT-020",
    "sub": "Màu Tím nhạt · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-020.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Tím nhạt"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 200,
    "visible": true
  },
  {
    "id": "rt-021",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking tím đậm – RT-021",
    "sub": "Màu Tím đậm · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-021.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Tím đậm"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 210,
    "visible": true
  },
  {
    "id": "rt-022",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking đỏ – RT-022",
    "sub": "Màu Đỏ · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-022.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Đỏ"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 220,
    "visible": true
  },
  {
    "id": "rt-023",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking hồng phấn – RT-023",
    "sub": "Màu Hồng phấn · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-023.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Hồng phấn"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 230,
    "visible": true
  },
  {
    "id": "rt-024",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh pastel – RT-024",
    "sub": "Màu Xanh pastel · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-024.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh pastel"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 240,
    "visible": true
  },
  {
    "id": "rt-025",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking be cát – RT-025",
    "sub": "Màu Be cát · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-025.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Be cát"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 250,
    "visible": true
  },
  {
    "id": "rt-026",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking nâu đất – RT-026",
    "sub": "Màu Nâu đất · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-026.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Nâu đất"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 260,
    "visible": true
  },
  {
    "id": "rt-027",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh lá đậm – RT-027",
    "sub": "Màu Xanh lá đậm · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-027.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh lá đậm"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 270,
    "visible": true
  },
  {
    "id": "rt-028",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking trắng xám – RT-028",
    "sub": "Màu Trắng xám · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-028.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Trắng xám"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 280,
    "visible": true
  },
  {
    "id": "rt-030",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking vàng – RT-030",
    "sub": "Màu Vàng · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-030.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Vàng"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 290,
    "visible": true
  },
  {
    "id": "rt-031",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking hồng tím – RT-031",
    "sub": "Màu Hồng tím · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-031.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Hồng tím"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 300,
    "visible": true
  },
  {
    "id": "rt-032",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking ghi sáng – RT-032",
    "sub": "Màu Ghi sáng · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-032.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Ghi sáng"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 310,
    "visible": true
  },
  {
    "id": "rt-033",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh lá nhạt – RT-033",
    "sub": "Màu Xanh lá nhạt · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-033.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh lá nhạt"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 320,
    "visible": true
  },
  {
    "id": "rt-034",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking ghi nhạt – RT-034",
    "sub": "Màu Ghi nhạt · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-034.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Ghi nhạt"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 330,
    "visible": true
  },
  {
    "id": "rt-035",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking trắng / đen – RT-035",
    "sub": "Màu Trắng / đen · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-035.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Trắng / đen"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 340,
    "visible": true
  },
  {
    "id": "rt-036",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh ngọc – RT-036",
    "sub": "Màu Xanh ngọc · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-036.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh ngọc"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 350,
    "visible": true
  },
  {
    "id": "rt-037",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh bạc hà – RT-037",
    "sub": "Màu Xanh bạc hà · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-037.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh bạc hà"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 360,
    "visible": true
  },
  {
    "id": "rt-038",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking cam – RT-038",
    "sub": "Màu Cam · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-038.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Cam"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 370,
    "visible": true
  },
  {
    "id": "rt-039",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh rêu – RT-039",
    "sub": "Màu Xanh rêu · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-039.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh rêu"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 380,
    "visible": true
  },
  {
    "id": "rt-040",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking cam – RT-040",
    "sub": "Màu Cam · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-040.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Cam"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 390,
    "visible": true
  },
  {
    "id": "rt-041",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking đỏ – RT-041",
    "sub": "Màu Đỏ · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-041.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Đỏ"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 400,
    "visible": true
  },
  {
    "id": "rt-042",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh rêu nhạt – RT-042",
    "sub": "Màu Xanh rêu nhạt · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-042.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh rêu nhạt"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 410,
    "visible": true
  },
  {
    "id": "rt-043",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking tím lavender – RT-043",
    "sub": "Màu Tím lavender · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-043.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Tím lavender"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 420,
    "visible": true
  },
  {
    "id": "rt-044",
    "cat": "phu-kien",
    "type": "Balo",
    "name": "Balo trekking xanh rêu – RT-044",
    "sub": "Màu Xanh rêu · Thêm ngày +20K/ngày",
    "price": 160000,
    "priceMax": null,
    "img": "images/products/RT-044.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Balo trekking trợ lực, nhiều ngăn tiện lợi.",
    "spec": [
      [
        "Màu sắc",
        "Xanh rêu"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 430,
    "visible": true
  },
  {
    "id": "rt-045",
    "cat": "phu-kien",
    "type": "Balo",
    "name": "Balo trekking vàng / hồng – RT-045",
    "sub": "Màu Vàng / hồng · Thêm ngày +20K/ngày",
    "price": 160000,
    "priceMax": null,
    "img": "images/products/RT-045.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Balo trekking trợ lực, nhiều ngăn tiện lợi.",
    "spec": [
      [
        "Màu sắc",
        "Vàng / hồng"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 440,
    "visible": true
  },
  {
    "id": "rt-046",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking ghi nhạt – RT-046",
    "sub": "Màu Ghi nhạt · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-046.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Ghi nhạt"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 450,
    "visible": true
  },
  {
    "id": "rt-047",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking xanh rêu đậm – RT-047",
    "sub": "Màu Xanh rêu đậm · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-047.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Xanh rêu đậm"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 460,
    "visible": true
  },
  {
    "id": "rt-048",
    "cat": "trang-phuc",
    "type": "Áo",
    "name": "Áo khoác trekking hồng nhạt – RT-048",
    "sub": "Màu Hồng nhạt · Thêm ngày +20K/ngày",
    "price": 120000,
    "priceMax": null,
    "img": "images/products/RT-048.jpg?v=match2",
    "homeImg": null,
    "sizes": [
      "Freesize"
    ],
    "layout": "w4 r2",
    "desc": "Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.",
    "spec": [
      [
        "Màu sắc",
        "Hồng nhạt"
      ],
      [
        "Đặt cọc",
        "CCCD hoặc tiền"
      ],
      [
        "Thêm ngày",
        "+20.000đ/ngày"
      ]
    ],
    "sort": 470,
    "visible": true
  }
];


  const cfg = window.RENTTREK_CONFIG || {};
  const live = !!(cfg.SUPABASE_URL && cfg.SUPABASE_ANON_KEY);
  const BUCKET = cfg.BUCKET || 'products';

  // Ảnh Unsplash nhận tham số kích thước; ảnh cục bộ tự động thêm tham số làm mới bộ nhớ đệm
  const imgUrl = (url, w = 900) => !url ? '' : url.startsWith(U) ? `${url}${url.includes('?') ? '&' : '?'}w=${w}` : (url.startsWith('images/') && !url.includes('?') ? `${url}?v=rt2` : url);

  const fromRow = r => ({ id:r.id, cat:r.cat, type:r.type, name:r.name, sub:r.sub || '', price:r.price, priceMax:r.price_max,
    img:r.img_url || '', homeImg:r.home_img || '', sizes:r.sizes || [], layout:r.layout || 'w4 r2', desc:r.description || '', spec:r.spec || [],
    sort:r.sort ?? 0, visible:r.visible !== false });
  const toRow = p => ({ id:p.id, cat:p.cat, type:p.type, name:p.name, sub:p.sub, price:p.price, price_max:p.priceMax || null,
    img_url:p.img, home_img:p.homeImg || null, sizes:p.sizes, layout:p.layout, description:p.desc, spec:p.spec, sort:p.sort, visible:p.visible });

  const loadScript = src => new Promise((res, rej) => {
    const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error('Không tải được ' + src));
    document.head.appendChild(s);
  });

  // ---------- Supabase ----------
  function supabaseStore() {
    let sb;
    const ready = loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js')
      .then(() => { sb = window.supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY); });
    const chk = ({ data, error }) => { if (error) throw new Error(error.message); return data; };
    return {
      mode: 'supabase', ready,
      async list({ all = false } = {}) {
        await ready;
        let q = sb.from('products').select('*').order('sort', { ascending: true });
        if (!all) q = q.eq('visible', true);
        return chk(await q).map(fromRow);
      },
      async save(p) { await ready; return fromRow(chk(await sb.from('products').upsert(toRow(p)).select().single())); },
      async remove(id) { await ready; chk(await sb.from('products').delete().eq('id', id)); },
      async upload(blob, name) {
        await ready;
        const path = `${Date.now()}-${name}`;
        chk(await sb.storage.from(BUCKET).upload(path, blob, { contentType: blob.type, upsert: false }));
        return sb.storage.from(BUCKET).getPublicUrl(path).data.publicUrl;
      },
      async signIn(email, password) { await ready; chk(await sb.auth.signInWithPassword({ email, password })); },
      async signOut() { await ready; await sb.auth.signOut(); },
      async user() { await ready; return (await sb.auth.getSession()).data.session?.user || null; },
    };
  }

  // ---------- Demo (localStorage) ----------
  function demoStore() {
    const KEY = 'renttrek-demo-products';
    const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(v)) return v; } catch (e) {} return DEFAULT_PRODUCTS.map(p => ({ ...p })); };
    const write = list => { try { localStorage.setItem(KEY, JSON.stringify(list)); } catch (e) { throw new Error('Bộ nhớ trình duyệt đã đầy — ở chế độ demo chỉ lưu được ít ảnh. Hãy kết nối Supabase.'); } };
    const sorted = l => l.slice().sort((a, b) => a.sort - b.sort);
    return {
      mode: 'demo', ready: Promise.resolve(),
      async list({ all = false } = {}) { const l = sorted(read()); return all ? l : l.filter(p => p.visible); },
      async save(p) { const l = read(); const i = l.findIndex(x => x.id === p.id); i < 0 ? l.push(p) : (l[i] = p); write(l); return p; },
      async remove(id) { write(read().filter(p => p.id !== id)); },
      async upload(blob) { return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); }); },
      async signIn() { sessionStorage.setItem('rt-demo-auth', '1'); }, async signOut() { sessionStorage.removeItem('rt-demo-auth'); },
      async user() { return sessionStorage.getItem('rt-demo-auth') ? { email: 'demo' } : null; },
      reset() { localStorage.removeItem(KEY); },
    };
  }

  const store = live ? supabaseStore() : demoStore();
  window.RTStore = Object.assign(store, { DEFAULT_PRODUCTS, REAL_PRODUCTS: DEFAULT_PRODUCTS, imgUrl });
})();
