Để sử dụng ảnh của riêng bạn:
1. Copy 15 tấm ảnh vào thư mục này.
2. Đổi tên chúng thành `photo-1.jpg`, `photo-2.jpg`, ... đến `photo-15.jpg`.
3. Mở file `script.js`, tìm dòng chữ:
   `img.src = \`https://picsum.photos/400/600?random=${i}\`;`
4. Sửa nó thành:
   `img.src = \`images/photo-${i}.jpg\`;`
