# Anton IPTV — proyek awal Samsung Tizen TV

Ini adalah **prototipe pemutar playlist M3U/M3U8**, bukan aplikasi dengan channel bawaan.

## Fitur
- Memuat playlist M3U melalui URL.
- Pencarian channel dan filter kategori.
- Favorit disimpan di penyimpanan lokal TV.
- Navigasi dasar dengan remote.
- Menggunakan Samsung AVPlay bila API tersedia, dengan fallback elemen video.

## Membuka dan memasang
1. Instal **Tizen Studio** pada komputer dan tambahkan ekstensi/SDK **TV** yang sesuai.
2. Buat/import proyek Web Application untuk TV, lalu salin file proyek ini ke dalam proyek.
3. Pastikan `config.xml` menggunakan profil TV dan versi minimum yang cocok dengan TV.
4. Hubungkan TV dan komputer pada jaringan yang sama, aktifkan Developer Mode di TV, lalu masukkan IP komputer pada pengaturan Developer Mode TV.
5. Dari Tizen Studio, buat certificate profile, hubungkan perangkat, lalu jalankan atau build paket `.wgt`.

Nama package dan application ID pada `config.xml` adalah contoh; sesuaikan melalui Tizen Studio bila diperlukan. Instalasi pada TV nyata memerlukan sertifikat/signature yang sesuai.

## Catatan kompatibilitas
- Versi Tizen dan dukungan codec berbeda menurut model/tahun TV.
- Sebagian playlist tidak dapat dimuat karena server menolak akses lintas domain (CORS), URL sudah mati, atau format stream tidak didukung.
- URL playlist dan stream harus berasal dari sumber yang legal dan kamu punya izin untuk mengaksesnya.
- Prototipe ini belum memiliki EPG, sinkronisasi cloud, atau dukungan DRM.
- Contoh lokal hanyalah demo alamat contoh dan tidak akan memutar siaran sungguhan.

## Berkas
- `index.html`: antarmuka.
- `style.css`: tampilan TV.
- `app.js`: pemuatan playlist, pencarian, favorit, dan playback.
- `config.xml`: metadata aplikasi Tizen.
