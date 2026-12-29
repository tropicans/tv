# DESIGN.md: PPKASN Kemensetneg TV Display & CMS

Dokumen ini menjadi sumber kebenaran tunggal untuk identitas visual, tipografi, warna, ruang, dan gerak pada aplikasi `frontend-display/` (`/` TV Display utama, `/agenda` Agenda Mingguan, dan `/admin` CMS Admin).

## Identitas & Arah

- **Produk:** Sistem papan informasi TV lobi dan CMS jadwal kegiatan untuk Pusat Pengembangan Kompetensi ASN (PPKASN), Kementerian Sekretariat Negara RI.
- **Karakter visual:** Terang, tenang, tepercaya, dan mudah dibaca dari jarak 3 sampai 5 meter pada layar TV 16:9, sekaligus efisien sebagai alat kerja admin di desktop dan ponsel.
- **Bahasa antarmuka:** Bahasa Indonesia secara konsisten (WIB / `Asia/Jakarta`).

## Dial Liveliness

| Permukaan | ENERGY | RHYTHM | MOTION | Alasan |
|---|---|---|---|---|
| TV Display (`/` & `/agenda`) | 2 (Balanced) | 2 (Balanced) | 1 (Calm) | Informasi harus cepat dipindai dari jauh tanpa gangguan animasi dekoratif; hanya perpindahan halaman minggu dan teks berjalan yang dapat dijeda. |
| CMS Admin (`/admin`, termasuk login) | 1 (Calm) | 2 (Balanced) | 1 (Calm) | Alat operasional harian membutuhkan fokus data, kontras tinggi, dan transisi cepat tanpa ornamen. |

## Palet Warna (Sky Blue MD3)

| Token | Hex | Peran |
|---|---|---|
| `background` / `surface` | `#f6fafe` | Dasar halaman terang pada seluruh rute (termasuk login CMS). |
| `surface-container-lowest` | `#ffffff` | Kartu konten utama (elevasi tonal di atas dasar `#f6fafe`). |
| `secondary-fixed` | `#cfe6f2` | Lapisan gradien halus latar belakang dan aksen tenang. |
| `primary` | `#00677f` | Aksen tunggal untuk aksi utama, tab aktif, dan indikator fokus (`:focus-visible`). |
| `on-primary-fixed-variant` | `#004e60` | Teks aksen kontras tinggi di atas blok `primary-fixed`. |
| Panel Agenda TV | `#8EC5E8` | Wadah blok jadwal utama pada `/`, dipasangkan dengan teks gelap `#0f172a` (`9.61:1`). |
| `outline` | `#525e63` | Teks sekunder dan batas elemen dengan kontras `>= 6.05:1` di atas permukaan terang. |
| Semantik status | `red-700`, `amber-700`, `emerald-700`, `blue-700`, `purple-700` | Khusus kategori ticker, peringatan gempa, dan konfirmasi aksi agar selalu `>= 5.0:1` terhadap teks putih. |

## Tipografi

- **Font tunggal:** `Manrope` (bobot 400, 500, 600, 700, 800). Dipilih karena tinggi-x besar, bentuk geometris yang bersih untuk layar TV jarak jauh, dan selaras dengan arah awal proyek (menggantikan campuran `Inter` + `Space Grotesk`).
- **Angka:** Gunakan `tabular-nums` pada jam, suhu, dan waktu shalat agar digit tidak bergeser saat berubah.
- **Ukuran minimum TV:** Hindari teks di bawah `12px` (`text-xs`) untuk informasi yang dibaca dari layar TV; gunakan `text-sm` atau lebih besar pada isi jadwal, dan tracking wajar (`tracking-wide` / `tracking-wider`).

## Radius, Elevasi & Dosis Kaca

- **Skala radius:** `rounded-lg` (badge kecil), `rounded-xl` (input, tombol, badge waktu), `rounded-2xl` (kartu item & panel kompak), `rounded-3xl` (wadah utama TV). Hindari `rounded-full` untuk semua kontrol kecuali pill hitungan/indikator kecil.
- **Elevasi tonal:** Mayoritas kartu memakai latar solid `bg-white/95` atau `bg-white` dengan batas tipis `border-slate-200/80` dan `shadow-sm` atau `shadow-md`. Bayangan besar (`shadow-xl`/`shadow-2xl`) tidak dipakai serentak di semua komponen.
- **Dosis glassmorphism (`backdrop-blur`):** Maksimal 1 elemen aksen per layar (hanya `Header` TV memakai `backdrop-blur-md`). Panel kartu, sidebar, form, tabel, dan modal tetap solid agar hierarki tajam dan ringan dirender.

## Ikon & Media

- **Ikon tunggal:** `lucide-react` (ter-bundle lokal, tidak bergantung CDN font ikon saat intranet terbatas).
- **Logo & iframe:** Semua `<img>` dan `<iframe>` wajib memiliki `width` dan `height` eksplisit. Logo eksternal (Wikimedia Setneg) menyediakan fallback teks `"SETNEG RI"` jika gagal dimuat. Video hero tidak memakai `loading="lazy"`.

## Aksesibilitas & Gerak

- **Kontras:** Seluruh teks, badge, tombol, dan ikon wajib lulus WCAG AA (`4.5:1` teks normal, `3.0:1` teks besar dan batas non-teks) melalui `contrast-check.py`.
- **Keyboard & kontrol:** Indikator `:focus-visible` `2px solid #00677f`, `cursor: pointer` pada seluruh kontrol aktif, `htmlFor`/`id` pada seluruh field form, dialog/drawer dapat ditutup dengan `Escape`, dan seluruh gerak otomatis `> 5` detik memiliki tombol jeda/putar serta menghormati `prefers-reduced-motion: reduce`.
- **Larangan dekorasi:** Tidak ada `animate-bounce`, `animate-pulse`, `animate-ping`, `animate-float`, atau orb blur gelap di antarmuka produksi.

## Alasan Satu Baris Keputusan Utama (R-31)

- **Latar terang Sky Blue (termasuk login `/admin`):** Menjaga satu identitas visual instansi dari gerbang masuk sampai layar lobi dan menghindari estetika gelap generik.
- **Aksen tunggal `#00677f`:** Memusatkan perhatian pada aksi utama, minggu/tab aktif, dan fokus keyboard tanpa menyebarkan aksen ke setiap elemen.
- **Tipografi `Manrope` tunggal:** Menghilangkan beban multi-font default AI dan meningkatkan keterbacaan angka/huruf dari jarak 3 sampai 5 meter.
- **Ikon `lucide-react` tunggal:** Menghapus ketergantungan font `Material Symbols` eksternal dan menyatukan bobot garis ikon di semua rute.
- **Shell `flex-col` non-fixed:** Mencegah header/footer menumpuk konten secara matematis di desktop maupun ponsel.
- **Kartu solid tonal dengan `backdrop-blur` hanya di `Header`:** Menjaga kedalaman hierarki dan performa render di perangkat TV berdaya rendah.
- **Indikator status nyata (`Terhubung` / `Gangguan Koneksi` / `PERINGATAN GEMPA`):** Memastikan dot warna hanya mewakili status sistem yang benar-benar terjadi.
