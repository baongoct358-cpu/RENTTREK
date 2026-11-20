-- ============================================================
-- RentTrek — chạy 1 lần trong Supabase → SQL Editor → New query → Run
-- ============================================================

-- 1) Bảng sản phẩm
create table if not exists public.products (
  id          text primary key,
  cat         text not null check (cat in ('trang-phuc','phu-kien')),
  type        text not null,
  name        text not null,
  sub         text default '',
  price       integer not null check (price >= 0),
  price_max   integer,
  img_url     text,
  home_img    text,          -- ảnh riêng cho trang chủ (bỏ trống = dùng img_url)
  sizes       text[] default '{}',
  layout      text default 'w4 r2',
  description text default '',
  spec        jsonb default '[]'::jsonb,
  sort        integer default 0,
  visible     boolean default true,
  updated_at  timestamptz default now()
);
-- project tạo trước khi có cột ảnh trang chủ
alter table public.products add column if not exists home_img text;

-- 2) Danh sách email được quyền quản trị
create table if not exists public.admins (email text primary key);
alter table public.admins enable row level security;  -- không ai đọc/ghi được từ web

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where lower(email) = lower(auth.jwt() ->> 'email'));
$$;

-- 3) Quyền: ai cũng xem được sản phẩm đang hiện; chỉ admin được sửa
alter table public.products enable row level security;
drop policy if exists "public read" on public.products;
drop policy if exists "admin all" on public.products;
create policy "public read" on public.products for select using (visible or public.is_admin());
create policy "admin all"   on public.products for all using (public.is_admin()) with check (public.is_admin());

-- 3b) Cấp quyền truy cập bảng cho web (RLS ở trên vẫn giới hạn ai làm được gì)
grant usage on schema public to anon, authenticated;
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant execute on function public.is_admin() to anon, authenticated;

-- 4) Kho ảnh công khai; chỉ admin được tải lên / xoá
insert into storage.buckets (id, name, public) values ('products', 'products', true)
on conflict (id) do update set public = true;
drop policy if exists "rt public read" on storage.objects;
drop policy if exists "rt admin write" on storage.objects;
drop policy if exists "rt admin update" on storage.objects;
drop policy if exists "rt admin delete" on storage.objects;
create policy "rt public read"  on storage.objects for select using (bucket_id = 'products');
create policy "rt admin write"  on storage.objects for insert with check (bucket_id = 'products' and public.is_admin());
create policy "rt admin update" on storage.objects for update using (bucket_id = 'products' and public.is_admin());
create policy "rt admin delete" on storage.objects for delete using (bucket_id = 'products' and public.is_admin());

-- 5) Dữ liệu sản phẩm thực tế của cửa hàng (giá niêm yết chuẩn mức cao nhất)
insert into public.products (id, cat, type, name, sub, price, price_max, img_url, sizes, layout, description, spec, sort, visible) values
  ('rt-001', 'trang-phuc', 'Áo', 'Áo khoác trekking đỏ – RT-001', 'Màu Đỏ · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-001.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Đỏ"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 10, true),
  ('rt-002', 'trang-phuc', 'Áo', 'Áo khoác trekking đen – RT-002', 'Màu Đen · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-002.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Đen"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 20, true),
  ('rt-003', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh ngọc – RT-003', 'Màu Xanh ngọc · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-003.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh ngọc"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 30, true),
  ('rt-004', 'phu-kien', 'Balo', 'Balo trekking xám / hồng – RT-004', 'Màu Xám / hồng · Thêm ngày +20K/ngày', 160000, null, 'images/products/RT-004.jpg', array['Freesize']::text[], 'w4 r2', 'Balo trekking trợ lực, nhiều ngăn tiện lợi.', '[["Màu sắc", "Xám / hồng"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 40, true),
  ('rt-005', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh dương – RT-005', 'Màu Xanh dương · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-005.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh dương"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 50, true),
  ('rt-006', 'trang-phuc', 'Áo', 'Áo khoác trekking vàng mù tạt – RT-006', 'Màu Vàng mù tạt · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-006.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Vàng mù tạt"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 60, true),
  ('rt-007', 'trang-phuc', 'Áo', 'Áo khoác trekking đen – RT-007', 'Màu Đen · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-007.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Đen"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 70, true),
  ('rt-008', 'trang-phuc', 'Áo', 'Áo khoác trekking vàng – RT-008', 'Màu Vàng · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-008.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Vàng"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 80, true),
  ('rt-009', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh ngọc – RT-009', 'Màu Xanh ngọc · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-009.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh ngọc"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 90, true),
  ('rt-010', 'trang-phuc', 'Áo', 'Áo khoác trekking đỏ – RT-010', 'Màu Đỏ · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-010.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Đỏ"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 100, true),
  ('rt-011', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh lá nhạt – RT-011', 'Màu Xanh lá nhạt · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-011.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh lá nhạt"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 110, true),
  ('rt-012', 'trang-phuc', 'Áo', 'Áo khoác trekking đen – RT-012', 'Màu Đen · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-012.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Đen"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 120, true),
  ('rt-013', 'trang-phuc', 'Áo', 'Áo khoác trekking be xám – RT-013', 'Màu Be xám · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-013.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Be xám"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 130, true),
  ('rt-014', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh turquoise – RT-014', 'Màu Xanh turquoise · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-014.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh turquoise"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 140, true),
  ('rt-015', 'trang-phuc', 'Áo', 'Áo khoác trekking trắng / đen – RT-015', 'Màu Trắng / đen · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-015.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Trắng / đen"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 150, true),
  ('rt-016', 'trang-phuc', 'Áo', 'Áo khoác trekking xám sáng – RT-016', 'Màu Xám sáng · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-016.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xám sáng"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 160, true),
  ('rt-017', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh rêu nhạt – RT-017', 'Màu Xanh rêu nhạt · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-017.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh rêu nhạt"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 170, true),
  ('rt-018', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh lá non – RT-018', 'Màu Xanh lá non · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-018.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh lá non"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 180, true),
  ('rt-019', 'trang-phuc', 'Áo', 'Áo khoác trekking cam – RT-019', 'Màu Cam · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-019.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Cam"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 190, true),
  ('rt-020', 'trang-phuc', 'Áo', 'Áo khoác trekking tím nhạt – RT-020', 'Màu Tím nhạt · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-020.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Tím nhạt"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 200, true),
  ('rt-021', 'trang-phuc', 'Áo', 'Áo khoác trekking tím đậm – RT-021', 'Màu Tím đậm · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-021.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Tím đậm"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 210, true),
  ('rt-022', 'trang-phuc', 'Áo', 'Áo khoác trekking đỏ – RT-022', 'Màu Đỏ · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-022.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Đỏ"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 220, true),
  ('rt-023', 'trang-phuc', 'Áo', 'Áo khoác trekking hồng phấn – RT-023', 'Màu Hồng phấn · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-023.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Hồng phấn"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 230, true),
  ('rt-024', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh pastel – RT-024', 'Màu Xanh pastel · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-024.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh pastel"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 240, true),
  ('rt-025', 'trang-phuc', 'Áo', 'Áo khoác trekking be cát – RT-025', 'Màu Be cát · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-025.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Be cát"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 250, true),
  ('rt-026', 'trang-phuc', 'Áo', 'Áo khoác trekking nâu đất – RT-026', 'Màu Nâu đất · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-026.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Nâu đất"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 260, true),
  ('rt-027', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh lá đậm – RT-027', 'Màu Xanh lá đậm · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-027.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh lá đậm"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 270, true),
  ('rt-028', 'trang-phuc', 'Áo', 'Áo khoác trekking trắng xám – RT-028', 'Màu Trắng xám · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-028.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Trắng xám"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 280, true),
  ('rt-030', 'trang-phuc', 'Áo', 'Áo khoác trekking vàng – RT-030', 'Màu Vàng · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-030.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Vàng"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 290, true),
  ('rt-031', 'trang-phuc', 'Áo', 'Áo khoác trekking hồng tím – RT-031', 'Màu Hồng tím · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-031.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Hồng tím"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 300, true),
  ('rt-032', 'trang-phuc', 'Áo', 'Áo khoác trekking ghi sáng – RT-032', 'Màu Ghi sáng · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-032.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Ghi sáng"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 310, true),
  ('rt-033', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh lá nhạt – RT-033', 'Màu Xanh lá nhạt · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-033.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh lá nhạt"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 320, true),
  ('rt-034', 'trang-phuc', 'Áo', 'Áo khoác trekking ghi nhạt – RT-034', 'Màu Ghi nhạt · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-034.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Ghi nhạt"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 330, true),
  ('rt-035', 'trang-phuc', 'Áo', 'Áo khoác trekking trắng / đen – RT-035', 'Màu Trắng / đen · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-035.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Trắng / đen"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 340, true),
  ('rt-036', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh ngọc – RT-036', 'Màu Xanh ngọc · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-036.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh ngọc"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 350, true),
  ('rt-037', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh bạc hà – RT-037', 'Màu Xanh bạc hà · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-037.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh bạc hà"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 360, true),
  ('rt-038', 'trang-phuc', 'Áo', 'Áo khoác trekking cam – RT-038', 'Màu Cam · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-038.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Cam"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 370, true),
  ('rt-039', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh rêu – RT-039', 'Màu Xanh rêu · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-039.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh rêu"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 380, true),
  ('rt-040', 'trang-phuc', 'Áo', 'Áo khoác trekking cam – RT-040', 'Màu Cam · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-040.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Cam"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 390, true),
  ('rt-041', 'trang-phuc', 'Áo', 'Áo khoác trekking đỏ – RT-041', 'Màu Đỏ · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-041.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Đỏ"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 400, true),
  ('rt-042', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh rêu nhạt – RT-042', 'Màu Xanh rêu nhạt · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-042.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh rêu nhạt"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 410, true),
  ('rt-043', 'trang-phuc', 'Áo', 'Áo khoác trekking tím lavender – RT-043', 'Màu Tím lavender · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-043.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Tím lavender"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 420, true),
  ('rt-044', 'phu-kien', 'Balo', 'Balo trekking xanh rêu – RT-044', 'Màu Xanh rêu · Thêm ngày +20K/ngày', 160000, null, 'images/products/RT-044.jpg', array['Freesize']::text[], 'w4 r2', 'Balo trekking trợ lực, nhiều ngăn tiện lợi.', '[["Màu sắc", "Xanh rêu"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 430, true),
  ('rt-045', 'phu-kien', 'Balo', 'Balo trekking vàng / hồng – RT-045', 'Màu Vàng / hồng · Thêm ngày +20K/ngày', 160000, null, 'images/products/RT-045.jpg', array['Freesize']::text[], 'w4 r2', 'Balo trekking trợ lực, nhiều ngăn tiện lợi.', '[["Màu sắc", "Vàng / hồng"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 440, true),
  ('rt-046', 'trang-phuc', 'Áo', 'Áo khoác trekking ghi nhạt – RT-046', 'Màu Ghi nhạt · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-046.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Ghi nhạt"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 450, true),
  ('rt-047', 'trang-phuc', 'Áo', 'Áo khoác trekking xanh rêu đậm – RT-047', 'Màu Xanh rêu đậm · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-047.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Xanh rêu đậm"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 460, true),
  ('rt-048', 'trang-phuc', 'Áo', 'Áo khoác trekking hồng nhạt – RT-048', 'Màu Hồng nhạt · Thêm ngày +20K/ngày', 120000, null, 'images/products/RT-048.jpg', array['Freesize']::text[], 'w4 r2', 'Áo khoác trekking cản gió, chống nước nhẹ, thoáng khí.', '[["Màu sắc", "Hồng nhạt"], ["Đặt cọc", "CCCD hoặc tiền"], ["Thêm ngày", "+20.000đ/ngày"]]'::jsonb, 470, true)
on conflict (id) do update set cat=excluded.cat, type=excluded.type, name=excluded.name, sub=excluded.sub, price=excluded.price, price_max=excluded.price_max, img_url=excluded.img_url, description=excluded.description, spec=excluded.spec, sort=excluded.sort;

-- 6) THÊM EMAIL ADMIN — đổi thành email của shop rồi chạy dòng này
-- insert into public.admins (email) values ('email-cua-shop@gmail.com');
