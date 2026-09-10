# Project TODO

- [x] Menjaga seluruh workspace tetap publik tanpa halaman login dan tanpa dashboard analisa.
- [x] Menyiapkan skema database untuk proyek publik, warna/palet, kalkulator, shopping list, quotation, dan foto referensi.
- [x] Menambahkan helper database dan prosedur tRPC publik untuk CRUD proyek serta data turunannya.
- [x] Membangun shell aplikasi dengan navigasi Calculator, Color Studio, Visualiser, Projects, dan Quotation.
- [x] Mengimplementasikan kalkulator kebutuhan cat dengan luas dinding, bukaan, coat, coverage, produk, kemasan, dan breakdown biaya live.
- [x] Mengimplementasikan studio warna dengan swatch kurasi, pencarian kode warna, palet tersimpan, dan kombinasi komplementer.
- [x] Mengimplementasikan visualisasi indoor/outdoor dengan kontrol tipe ruang, mode cahaya, dan permukaan warna yang dapat diedit.
- [x] Menghubungkan pemilihan warna serta hasil kalkulator ke proyek tersimpan.
- [x] Mengimplementasikan upload foto referensi aman ke storage dan metadata foto pada proyek.
- [x] Mengimplementasikan shopping list dan quotation printable dari proyek tersimpan.
- [x] Menulis atau memperbarui unit test Vitest untuk kalkulasi dan prosedur backend publik.
- [x] Memvalidasi typecheck, test, build, dan preview responsif sebelum checkpoint akhir.
- [x] Menyimpan checkpoint akhir setelah semua item selesai.

## History

- [x] Proyek web-db-user diinisialisasi sebagai fondasi frontend React dan backend Express/tRPC.
- [x] Persyaratan publik tanpa login, fitur lengkap, dan arah desain isometrik diterima.
- [x] Aplikasi ditetapkan menggunakan public tRPC procedures dan database untuk persistensi.
- [x] Backend scaffold tidak akan menampilkan alur OAuth/login di UI.
- [x] Perubahan terbaru: implementasikan spesifikasi workspace publik lengkap dari pengguna.
- [x] Perubahan terbaru: gunakan gaya modern isometrik dengan bidang teal, biru, coral transparan, grid putih, dan tipografi sans-serif berat.
- [x] Perubahan terbaru: tambahkan persistensi proyek, foto referensi, shopping list, serta quotation customer-ready.

> Catatan: item perubahan terbaru dipertahankan sebagai riwayat permintaan dan akan dicentang setelah implementasi selesai.

## Decisions

- Identitas publik proyek memakai `publicId` acak yang tersimpan di browser, bukan autentikasi pengguna.
- Data bisnis disimpan di database; bytes foto disimpan melalui storage dan hanya metadata URL/key yang disimpan di database.
- Perhitungan biaya berjalan deterministik di frontend untuk feedback live dan divalidasi ulang di backend saat proyek/quotation disimpan.
- Tidak ada route login, tombol login, atau halaman dashboard analisa.
- Quotation dirender sebagai halaman print-ready menggunakan browser print dialog, tanpa dependensi PDF server tambahan.
- Visualizer menggunakan preview surfaces berbasis CSS/SVG yang interaktif dan bukan gambar dummy statis.

## Proposed data vocabulary

- `publicId`: token proyek anonim yang dibuat client dan dipakai oleh public tRPC procedures.
- `paintProject`: proyek dengan nama, tipe visualizer, input kalkulator, selected palette, totals, dan timestamps.
- `projectSurface`: permukaan visualizer indoor/outdoor dan HEX warna aktif.
- `projectPhoto`: metadata foto referensi yang tersimpan di storage.
- `shoppingItem`: item belanja material dengan quantity, unit, price, dan checked state.
- `quotationItem`: baris quotation material atau jasa dengan quantity, unit price, dan subtotal.
- `paintProduct`: katalog produk/kemasan/coverage yang dapat dipakai kalkulator.
- `colourPreset`: swatch dan preset kombinasi kurasi.

## Verification checklist

- [x] Public routes tidak memanggil `useAuth` untuk blocking akses.
- [x] Calculator output berubah saat dimensi, bukaan, coat, coverage, product, atau price berubah.
- [x] Backend create/list/update project tersedia sebagai public procedures.
- [x] Foto tidak disimpan sebagai blob/database content.
- [x] Quotation subtotal dan total konsisten dengan shopping list.
- [x] Test, typecheck, build, dan screenshots lulus.

## Follow-up gaps found during verification

- [x] Gunakan ukuran kemasan produk nyata (`sizes`) untuk menghitung kombinasi kaleng dan dukung luas bukaan yang fleksibel.
- [x] Tambahkan pilihan template ruang indoor/outdoor yang benar-benar mengubah preview dan state proyek.
- [x] Implementasikan alur get/update proyek di frontend untuk memuat seluruh field tersimpan dan menghindari konflik publicId.
- [x] Hydrate quotation dan shopping list dari data proyek tersimpan saat proyek dibuka.
- [x] Tambahkan Vitest untuk prosedur CRUD proyek publik dan validasi upload foto.
- [x] Revisi status item fitur parsial dan riwayat permintaan setelah gap diselesaikan.

## New user-requested improvements

- [x] Mengganti preview visualizer menjadi scene isometrik/perspektif berlapis dengan wall plane, floor plane, ceiling/roof, bukaan, objek, dan shadow yang benar-benar menunjukkan kedalaman.
- [x] Memperluas Color Studio dengan keluarga warna dan curated palettes tambahan berbasis referensi visual yang telah ditinjau.
- [x] Menambahkan prosedur AI vision publik yang mengembalikan polygon mask dinding dan confidence, tanpa membocorkan credential ke client.
- [x] Menambahkan UI upload foto before/after, overlay mask yang bisa dipilih, apply color, dan preview perbandingan.
- [x] Menambahkan ekspor quotation langsung ke file PDF serta tombol share WhatsApp.
- [x] Menambahkan tabel database katalog produk, wilayah harga, prosedur publik katalog, dan editor katalog.
- [x] Menambahkan selector region yang mengubah harga dan hasil quotation secara live.
- [x] Menambah regression tests untuk mask AI, katalog regional, dan ekspor/sharing helpers.

## Verification follow-ups

- [x] Menambahkan ceiling/roof plane nyata pada scene isometrik baru dan menghapus visualizer lama yang redundan.
- [x] Mengekstrak helper PDF dan WhatsApp ke util bersama lalu menambahkan test deterministik untuk keduanya.

- [x] Menghapus blok JSX preview visualizer lama yang masih tersembunyi, bukan hanya menyembunyikannya dengan CSS.

## New user-requested improvements

- [x] Menambahkan editor polygon manual pada foto AI dengan tambah titik, hapus titik, drag titik, reset ke hasil AI, dan simpan koreksi mask.
- [x] Menambahkan parser CSV/XLSX client-side dengan validasi kolom, preview baris, laporan error, dan bulk upsert ke database.
- [x] Menambahkan field quotation template untuk logo, nomor dokumen otomatis, termin pembayaran, dan metadata customer-ready yang ikut tersimpan serta tercetak/terekspor.
- [x] Menambahkan test untuk polygon editing helpers, validasi impor katalog, dan payload quotation template.
- [x] Membuat validasi fileUrl update mask kompatibel dengan URL storage absolut maupun path storage relatif.

## Verification gaps before delivery

- [x] Reset polygon harus mengembalikan polygon AI asli, bukan menghapus seluruh titik.
- [x] Panel impor harus menampilkan preview baris parsed sebelum bulk import.
- [x] Layout quotation print-ready harus menampilkan logo, nomor dokumen, customer, dan termin pembayaran.
- [x] Tambahkan helper polygon murni dan test add/drag/delete/reset serta perluas test metadata quotation.

## New user-requested improvements

- [x] Menambahkan tombol unduh template CSV dan XLSX dengan header katalog yang benar serta satu contoh baris nonaktif untuk panduan.
- [x] Menambahkan pencarian, pengurutan nama/harga/coverage, dan indikator hasil pada katalog produk regional.
- [x] Menambahkan helper validasi nomor WhatsApp Indonesia, feedback field, dan mencegah share bila nomor tidak valid.
- [x] Menambahkan pratinjau quotation sebelum ekspor PDF, termasuk metadata customer, logo, termin, line items, dan total.
- [x] Menambahkan test deterministik untuk template workbook, sorting katalog, validasi WhatsApp, dan payload preview PDF.

## Verification gap before delivery

- [x] Memisahkan contoh template dari data import aktif atau menandainya sebagai baris contoh yang selalu diabaikan parser, lalu menambahkan test regresinya.

## Final verification gap

- [x] Membatasi parser XLSX/CSV agar workbook hanya membaca sheet Products dan menambahkan test end-to-end bahwa sheet Example tidak ikut menghasilkan produk impor.

## New user-requested improvements

- [x] Menambahkan area drag-and-drop katalog dengan highlight drag-over, progress parsing/import, dan tombol cancel yang menghentikan proses sebelum bulk upsert.
- [x] Menambahkan filter katalog berdasarkan tipe Semua, Indoor, dan Outdoor yang bekerja bersama pencarian serta sorting.
- [x] Menambahkan pajak quotation dengan rate yang dapat diedit, subtotal, nilai pajak, grand total, dan konsistensi pada penyimpanan, preview, PDF, serta WhatsApp.
- [x] Menambahkan regression test untuk filter, alur import cancel/progress, dan perhitungan pajak quotation.

## Verification gaps before delivery

- [x] Memastikan taxRate masuk payload project saat save, dihydrate kembali saat project dibuka, dan memiliki regression test.
- [x] Mengekstrak state machine import progress/cancel ke helper murni dan menambahkan regression test pembatalan sebelum bulk upsert.

## Final verification gaps

- [x] Menambahkan test yang memverifikasi payload project menyimpan quotationMeta.taxRate dan data yang sama dapat dihydrate kembali.
- [x] Memperkuat helper import menjadi state machine yang membuktikan state cancelled menghentikan flow sebelum bulk upsert.

## Final verification gaps

- [x] Tambahkan helper pembangun payload project yang dipakai create/update agar test dapat memverifikasi quotationMeta.taxRate dan hydration melalui payload nyata.
- [x] Tambahkan helper submit guard yang mengembalikan false saat import cancelled dan test bahwa mutation bulk tidak dipanggil.

## New user-requested improvements

- [x] Merombak scene Visualiser agar punya perspektif/isometric camera, wall plane, floor plane, ceiling/roof, side walls, bukaan, furnitur, garis perspektif, depth shadow, dan kontrol yang terbaca sebagai ruang 3D.
- [x] Menambahkan konfigurasi tarif pajak per wilayah dan memakai tarif aktif pada quotation, preview, PDF, WhatsApp, save, serta hydration.
- [x] Menambahkan riwayat revisi quotation yang menyimpan snapshot metadata/line items/totals dan menyediakan daftar revisi serta restore/view.
- [x] Menambahkan upload foto berbasis chunk dengan progress nyata, cancel, validasi ukuran/tipe, dan penyelesaian upload ke storage tanpa mengirim file besar sekaligus.
- [x] Menambahkan regression test untuk tax region, quotation revision, chunk progress/cancel, dan helper scene geometry.

## Final verification gaps

- [x] Menambahkan aksi view/detail revision snapshot di UI quotation history dan menguji restore serta view.
- [x] Menghubungkan semua input upload foto ke helper validasi type/size yang sama, menyamakan batas ukuran UI dengan chunk uploader, dan menambahkan regression test invalid file.

## Final verification gap

- [x] Menambahkan helper murni untuk membuka detail dan me-restore snapshot quotation, lalu menambahkan regression test metadata serta line items yang dipulihkan.

## New UI change request

- [x] Menghapus pilihan Outdoor dari form Calculator agar hanya tersisa satu form input.
- [x] Mengubah label form Indoor menjadi Hitung Spesifikasi pada menu Calculator.
- [x] Menjalankan test, typecheck, build, dan verifikasi preview setelah perubahan Calculator.
