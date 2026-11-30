-- 50 artikel dummy berbahasa Indonesia untuk tabel posts
-- Pemetaan category_id (sesuaikan dengan tabel categories-mu):
--   1 Teknologi, 2 Kesehatan, 3 Pendidikan, 4 Kuliner, 5 Perjalanan, 6 Keuangan
-- author_id acak 1-6, status: 40 published + 10 draft, deleted_at = NULL

BEGIN TRANSACTION;

INSERT INTO posts (title, author_id, category_id, image, body, status, created_at, updated_at, deleted_at) VALUES
  ('Mengenal Dasar-Dasar Kecerdasan Buatan untuk Pemula', 1, 1, 'https://picsum.photos/seed/post1/800/450', 'Kecerdasan buatan atau AI adalah teknologi yang membuat komputer mampu meniru cara manusia belajar dan mengambil keputusan. Kita sudah memakainya setiap hari, mulai dari rekomendasi video hingga asisten suara di ponsel.

Untuk mulai belajar, kamu tidak harus langsung menguasai matematika yang rumit. Pahami dulu konsep dasarnya seperti data, model, dan pelatihan, lalu coba proyek kecil secara bertahap.', 'published', '2026-01-07 10:25:00', '2026-01-27 10:25:00', NULL),
  ('Tips Menjaga Keamanan Akun Online dari Peretasan', 5, 1, 'https://picsum.photos/seed/post2/800/450', 'Kata sandi yang kuat adalah lapisan pertahanan pertama. Gunakan kombinasi panjang yang berbeda untuk setiap akun, dan simpan di pengelola kata sandi agar tidak perlu dihafal.

Aktifkan juga verifikasi dua langkah dan waspadai tautan mencurigakan di pesan maupun email. Kebiasaan sederhana ini sudah mencegah sebagian besar kasus pembobolan akun.', 'published', '2026-01-15 09:23:00', '2026-02-02 09:23:00', NULL),
  ('Mengapa Kamu Perlu Belajar Pemrograman Sejak Dini', 1, 1, 'https://picsum.photos/seed/post3/800/450', 'Pemrograman melatih cara berpikir runtut: memecah masalah besar menjadi langkah-langkah kecil yang jelas. Kemampuan ini berguna di banyak bidang, tidak hanya di dunia teknologi.

Mulailah dari bahasa yang ramah pemula dan buat hal-hal sederhana, seperti kalkulator atau daftar tugas. Dari proyek kecil itulah pemahaman akan tumbuh.', 'published', '2026-01-18 08:05:00', '2026-01-31 11:05:00', NULL),
  ('Perbedaan Cloud Storage dan Penyimpanan Lokal', 5, 1, 'https://picsum.photos/seed/post4/800/450', 'Penyimpanan lokal berada di perangkatmu sendiri, seperti hard disk atau flash disk, sehingga bisa diakses tanpa internet. Cloud storage menyimpan berkas di server penyedia layanan dan bisa dibuka dari perangkat mana pun.

Keduanya punya kelebihan masing-masing. Cara paling aman adalah menggabungkan keduanya sebagai cadangan, sehingga data tetap ada jika salah satunya bermasalah.', 'published', '2026-01-24 09:35:00', '2026-02-06 09:35:00', NULL),
  ('Panduan Memilih Laptop untuk Mahasiswa Teknik', 1, 1, 'https://picsum.photos/seed/post5/800/450', 'Tentukan dulu kebutuhan utamamu. Mahasiswa yang sering membuat desain atau menjalankan simulasi membutuhkan prosesor dan RAM yang lebih besar dibandingkan yang hanya mengetik dan presentasi.

Perhatikan juga bobot, daya tahan baterai, dan layanan purna jual. Laptop yang ringan dan awet akan jauh lebih nyaman dibawa ke kampus setiap hari.', 'draft', '2026-01-29 11:40:00', '2026-02-18 15:40:00', NULL),
  ('Mengenal REST API dan Cara Kerjanya', 1, 1, 'https://picsum.photos/seed/post6/800/450', 'REST API adalah cara dua aplikasi saling bertukar data melalui protokol HTTP. Aplikasi klien mengirim permintaan ke sebuah alamat, lalu server membalas dengan data, biasanya dalam format JSON.

Metode yang umum dipakai adalah GET untuk membaca, POST untuk menambah, PUT untuk mengubah, dan DELETE untuk menghapus data.', 'published', '2026-02-08 17:25:00', '2026-02-09 18:25:00', NULL),
  ('Kenapa Aplikasi Sering Lambat dan Cara Mengatasinya', 5, 1, 'https://picsum.photos/seed/post7/800/450', 'Aplikasi bisa terasa lambat karena banyak hal: kueri database yang berat, gambar yang terlalu besar, atau terlalu banyak permintaan ke server. Langkah pertama adalah mengukur, bukan menebak.

Gunakan alat pemantau untuk menemukan bagian yang paling lambat, lalu perbaiki satu per satu, misalnya dengan menambah indeks database atau mengompres gambar.', 'published', '2026-02-14 10:18:00', '2026-02-27 11:18:00', NULL),
  ('Tren Teknologi yang Akan Mengubah Dunia Kerja', 6, 1, 'https://picsum.photos/seed/post8/800/450', 'Otomatisasi dan kecerdasan buatan mulai mengambil alih pekerjaan yang berulang. Di sisi lain, muncul kebutuhan akan keterampilan baru seperti analisis data dan pengelolaan sistem digital.

Kunci menghadapinya adalah terus belajar. Pekerja yang mau beradaptasi justru punya peluang lebih besar untuk berkembang.', 'published', '2026-02-16 17:19:00', '2026-03-05 23:19:00', NULL),
  ('Cara Aman Menggunakan Wi-Fi Publik', 2, 1, 'https://picsum.photos/seed/post9/800/450', 'Wi-Fi gratis di kafe atau bandara memang praktis, tetapi lalu lintas datanya lebih mudah diintip orang lain. Hindari membuka layanan perbankan atau memasukkan kata sandi penting saat tersambung.

Jika terpaksa, gunakan VPN dan pastikan situs yang dibuka memakai HTTPS. Matikan juga fitur berbagi berkas otomatis di perangkatmu.', 'published', '2026-02-23 09:37:00', '2026-03-13 14:37:00', NULL),
  ('Manfaat Tidur Cukup bagi Kesehatan Tubuh', 1, 2, 'https://picsum.photos/seed/post10/800/450', 'Tidur adalah waktu tubuh memulihkan diri. Orang dewasa umumnya membutuhkan sekitar tujuh sampai sembilan jam tidur setiap malam agar tetap bugar dan mampu berkonsentrasi.

Kurang tidur dalam jangka panjang berkaitan dengan menurunnya daya tahan tubuh dan suasana hati. Biasakan tidur dan bangun di jam yang sama setiap hari.', 'draft', '2026-03-02 09:35:00', '2026-03-04 13:35:00', NULL),
  ('Cara Mudah Membangun Kebiasaan Olahraga Rutin', 3, 2, 'https://picsum.photos/seed/post11/800/450', 'Mulailah dari target yang kecil, misalnya sepuluh menit gerak ringan setiap pagi. Kebiasaan lebih mudah terbentuk jika terasa ringan dan bisa dilakukan setiap hari.

Pilih olahraga yang kamu sukai dan ajak teman agar lebih semangat. Tingkatkan durasinya sedikit demi sedikit seiring tubuh mulai terbiasa.', 'published', '2026-03-10 11:31:00', '2026-03-27 14:31:00', NULL),
  ('Mengenal Pola Makan Seimbang untuk Keluarga', 3, 2, 'https://picsum.photos/seed/post12/800/450', 'Pola makan seimbang berarti piring yang terisi karbohidrat, protein, sayur, dan buah dalam porsi yang sesuai. Variasi menu membantu tubuh mendapatkan beragam zat gizi.

Batasi makanan yang terlalu manis, asin, dan berminyak. Mengajak anak ikut memilih sayur di pasar juga bisa menumbuhkan kebiasaan makan yang baik.', 'published', '2026-03-15 17:59:00', '2026-03-29 19:59:00', NULL),
  ('Pentingnya Minum Air Putih Setiap Hari', 5, 2, 'https://picsum.photos/seed/post13/800/450', 'Air membantu tubuh mengatur suhu, melancarkan pencernaan, dan membawa zat gizi ke seluruh sel. Kekurangan cairan dapat membuat tubuh lemas dan sulit berkonsentrasi.

Bawalah botol minum ke mana pun dan minum secara berkala, tidak menunggu haus. Warna urine yang jernih kekuningan biasanya menandakan cairan tubuh cukup.', 'published', '2026-03-19 10:44:00', '2026-03-26 10:44:00', NULL),
  ('Mengelola Stres Akibat Pekerjaan dengan Sehat', 4, 2, 'https://picsum.photos/seed/post14/800/450', 'Stres yang menumpuk bisa memengaruhi tidur, nafsu makan, dan hubungan dengan orang sekitar. Mengenali tanda-tandanya lebih awal membuat kita bisa bertindak sebelum terlalu berat.

Sisihkan waktu istirahat, bergerak, dan bercerita kepada orang tepercaya. Jika terasa sangat berat, jangan ragu berkonsultasi dengan tenaga profesional.', 'published', '2026-03-26 16:31:00', '2026-04-05 21:31:00', NULL),
  ('Kenapa Pemeriksaan Kesehatan Berkala Itu Penting', 4, 2, 'https://picsum.photos/seed/post15/800/450', 'Banyak penyakit tidak menimbulkan gejala di tahap awal. Pemeriksaan berkala membantu menemukannya lebih cepat sehingga penanganannya lebih mudah.

Tanyakan kepada dokter pemeriksaan apa saja yang sesuai dengan usia dan riwayat keluargamu, lalu jadwalkan secara rutin.', 'draft', '2026-04-01 17:04:00', '2026-04-04 21:04:00', NULL),
  ('Postur Duduk yang Benar saat Bekerja di Depan Komputer', 1, 2, 'https://picsum.photos/seed/post16/800/450', 'Duduklah dengan punggung bersandar, kaki menapak lantai, dan layar sejajar dengan mata. Posisi yang salah dalam waktu lama dapat memicu nyeri leher dan punggung.

Ingat juga untuk berdiri dan meregangkan badan setiap satu jam. Gerakan singkat itu membantu melancarkan aliran darah.', 'published', '2026-04-06 13:09:00', '2026-04-21 16:09:00', NULL),
  ('Manfaat Berjalan Kaki 30 Menit Setiap Hari', 6, 2, 'https://picsum.photos/seed/post17/800/450', 'Berjalan kaki adalah olahraga paling sederhana dan hampir tanpa biaya. Aktivitas ini baik untuk jantung, membantu menjaga berat badan, dan bisa memperbaiki suasana hati.

Kamu bisa mencicilnya, misalnya berjalan ke warung terdekat atau turun satu halte lebih awal dari biasanya.', 'published', '2026-04-11 16:36:00', '2026-04-21 18:36:00', NULL),
  ('Teknik Belajar Efektif untuk Menghadapi Ujian', 4, 3, 'https://picsum.photos/seed/post18/800/450', 'Belajar sedikit demi sedikit lebih efektif daripada belajar semalaman. Bagi materi menjadi bagian kecil dan ulangi secara berkala agar tersimpan di ingatan jangka panjang.

Cobalah menjelaskan materi dengan kata-katamu sendiri atau mengerjakan soal latihan. Cara ini menunjukkan bagian mana yang belum benar-benar kamu pahami.', 'published', '2026-04-19 17:31:00', '2026-05-07 23:31:00', NULL),
  ('Manfaat Membaca Buku Setiap Hari', 6, 3, 'https://picsum.photos/seed/post19/800/450', 'Membaca memperkaya kosakata, melatih fokus, dan membuka sudut pandang baru. Lima belas menit sehari sudah cukup untuk membentuk kebiasaan.

Mulailah dari bacaan yang kamu sukai, lalu perlahan coba topik lain. Jangan terpaku pada jumlah halaman, yang penting konsisten.', 'published', '2026-04-23 09:17:00', '2026-05-08 14:17:00', NULL),
  ('Cara Membuat Jadwal Belajar yang Realistis', 5, 3, 'https://picsum.photos/seed/post20/800/450', 'Jadwal yang terlalu padat biasanya cepat ditinggalkan. Perhatikan dulu waktu luangmu yang sebenarnya, lalu alokasikan sesi belajar yang singkat dan jelas tujuannya.

Selipkan waktu istirahat dan sisakan ruang untuk hal tak terduga. Evaluasi jadwalmu tiap minggu dan sesuaikan bila perlu.', 'draft', '2026-04-29 08:46:00', '2026-05-08 13:46:00', NULL),
  ('Pentingnya Literasi Digital di Era Internet', 3, 3, 'https://picsum.photos/seed/post21/800/450', 'Literasi digital bukan hanya soal mahir memakai gawai, tetapi juga kemampuan menilai kebenaran informasi. Di internet, kabar palsu menyebar sama cepatnya dengan kabar benar.

Biasakan memeriksa sumber, membandingkan beberapa berita, dan berpikir dulu sebelum membagikan sesuatu.', 'published', '2026-05-08 12:45:00', '2026-05-20 17:45:00', NULL),
  ('Tips Menulis Esai yang Rapi dan Mudah Dipahami', 1, 3, 'https://picsum.photos/seed/post22/800/450', 'Esai yang baik berawal dari gagasan utama yang jelas. Tulis kerangka singkat berisi pendahuluan, isi, dan penutup sebelum mulai menulis.

Gunakan kalimat yang ringkas dan satu gagasan untuk setiap paragraf. Sisihkan waktu untuk membaca ulang dan merapikan tulisanmu.', 'published', '2026-05-11 15:22:00', '2026-05-16 19:22:00', NULL),
  ('Belajar Bahasa Asing dengan Konsisten', 6, 3, 'https://picsum.photos/seed/post23/800/450', 'Kunci belajar bahasa asing adalah keteraturan, bukan durasi panjang sesekali. Dua puluh menit setiap hari lebih bermanfaat daripada tiga jam seminggu sekali.

Padukan membaca, mendengar, dan berbicara. Menonton film atau mendengarkan lagu berbahasa target membantu telinga terbiasa dengan pelafalan alami.', 'published', '2026-05-20 08:13:00', '2026-05-29 09:13:00', NULL),
  ('Peran Orang Tua dalam Pendidikan Anak', 2, 3, 'https://picsum.photos/seed/post24/800/450', 'Pendidikan anak tidak berhenti di sekolah. Orang tua berperan menciptakan suasana rumah yang mendukung, mulai dari menyediakan waktu belajar hingga menemani saat anak kesulitan.

Mendengarkan cerita anak tentang harinya juga penting. Perhatian sederhana itu menumbuhkan rasa percaya diri dan semangat belajar.', 'published', '2026-05-24 14:25:00', '2026-06-08 14:25:00', NULL),
  ('Memilih Jurusan Kuliah yang Sesuai Minat', 4, 3, 'https://picsum.photos/seed/post25/800/450', 'Memilih jurusan sebaiknya mempertimbangkan minat, kemampuan, dan prospek ke depan. Cari tahu isi mata kuliahnya, bukan hanya nama jurusannya.

Berbincanglah dengan kakak tingkat atau alumni untuk mendapat gambaran nyata. Keputusan yang dibuat dengan informasi cukup biasanya lebih memuaskan.', 'draft', '2026-06-01 14:35:00', '2026-06-09 15:35:00', NULL),
  ('Resep Nasi Goreng Rumahan yang Gurih', 6, 4, 'https://picsum.photos/seed/post26/800/450', 'Gunakan nasi yang sudah dingin agar butirannya tidak lembek saat digoreng. Tumis bawang merah, bawang putih, dan cabai hingga harum, lalu masukkan telur dan orak-arik sebentar.

Tambahkan nasi, kecap manis, dan garam secukupnya. Aduk dengan api besar supaya aromanya keluar, lalu sajikan dengan kerupuk dan acar.', 'published', '2026-06-08 12:45:00', '2026-06-21 14:45:00', NULL),
  ('Rahasia Sambal Terasi yang Tidak Cepat Basi', 2, 4, 'https://picsum.photos/seed/post27/800/450', 'Bakar terasi sebentar sebelum diulek agar aromanya lebih matang dan tahan lama. Cabai dan tomat sebaiknya digoreng atau direbus terlebih dahulu.

Simpan sambal dalam wadah bersih dan kering di kulkas. Gunakan sendok kering setiap kali mengambil agar tidak mudah berjamur.', 'published', '2026-06-13 11:09:00', '2026-06-15 12:09:00', NULL),
  ('Mengenal Berbagai Jenis Soto di Indonesia', 5, 4, 'https://picsum.photos/seed/post28/800/450', 'Hampir setiap daerah punya soto khasnya sendiri. Ada soto bening yang segar, soto santan yang gurih, hingga soto dengan kuah kuning berempah.

Isiannya pun beragam, dari ayam, daging sapi, hingga babat. Perbedaan itulah yang membuat berburu soto selalu menyenangkan.', 'published', '2026-06-17 18:14:00', '2026-06-17 21:14:00', NULL),
  ('Tips Memasak Tempe agar Renyah', 4, 4, 'https://picsum.photos/seed/post29/800/450', 'Iris tempe tipis-tipis dan rendam sebentar dalam bumbu bawang putih dan garam. Tiriskan hingga cukup kering agar tidak memercik saat digoreng.

Goreng dengan minyak yang sudah panas dan jangan terlalu sering dibolak-balik. Angkat saat warnanya keemasan lalu tiriskan di atas kertas minyak.', 'published', '2026-06-23 12:18:00', '2026-06-23 13:18:00', NULL),
  ('Camilan Sehat untuk Teman Kerja', 2, 4, 'https://picsum.photos/seed/post30/800/450', 'Camilan yang tepat membantu menjaga energi tanpa membuat mengantuk. Kacang panggang, buah potong, dan yogurt tawar adalah beberapa pilihan praktis.

Siapkan dalam wadah kecil sejak pagi agar tidak tergoda gorengan atau minuman manis di tengah hari.', 'draft', '2026-07-02 13:39:00', '2026-07-20 15:39:00', NULL),
  ('Cara Membuat Kopi Tubruk yang Nikmat', 6, 4, 'https://picsum.photos/seed/post31/800/450', 'Tuang bubuk kopi halus ke dalam gelas, lalu seduh dengan air yang baru mendidih. Biarkan sekitar tiga sampai empat menit agar ampasnya mengendap.

Tambahkan gula sesuai selera bila perlu. Minumlah perlahan dan sisakan ampas di dasar gelas.', 'published', '2026-07-08 17:41:00', '2026-07-09 20:41:00', NULL),
  ('Kuliner Pasar Tradisional yang Layak Dicoba', 1, 4, 'https://picsum.photos/seed/post32/800/450', 'Pasar tradisional adalah tempat terbaik menemukan jajanan khas yang sulit ditemukan di tempat lain. Mulai dari kue basah, lontong sayur, hingga bubur hangat di pagi hari.

Datanglah lebih pagi agar pilihannya masih lengkap, dan siapkan uang kecil untuk memudahkan transaksi.', 'published', '2026-07-14 14:25:00', '2026-07-26 17:25:00', NULL),
  ('Cara Menyimpan Bahan Makanan agar Awet', 1, 4, 'https://picsum.photos/seed/post33/800/450', 'Sayuran daun lebih awet bila dibungkus kertas dan disimpan di bagian bawah kulkas. Daging dan ikan sebaiknya dibagi per porsi sebelum dibekukan.

Selalu beri label tanggal pada wadah penyimpanan. Gunakan bahan yang lebih lama terlebih dahulu agar tidak terbuang.', 'published', '2026-07-19 18:25:00', '2026-07-20 19:25:00', NULL),
  ('Tips Liburan Hemat ke Bali', 5, 5, 'https://picsum.photos/seed/post34/800/450', 'Pesan tiket dan penginapan jauh-jauh hari biasanya jauh lebih murah. Hindari musim liburan puncak bila kamu ingin harga yang lebih bersahabat.

Sewa motor untuk berkeliling dan makan di warung lokal. Selain hemat, kamu juga bisa merasakan suasana yang lebih autentik.', 'published', '2026-07-23 15:10:00', '2026-07-26 17:10:00', NULL),
  ('Persiapan Mendaki Gunung bagi Pendaki Pemula', 5, 5, 'https://picsum.photos/seed/post35/800/450', 'Latih fisik beberapa minggu sebelumnya dengan jogging atau naik turun tangga. Pelajari jalur, cuaca, dan aturan di basecamp tempat kamu akan mendaki.

Bawa perlengkapan yang cukup, seperti jaket hangat, jas hujan, dan senter. Jangan mendaki sendirian dan selalu bawa kembali sampahmu.', 'draft', '2026-07-28 09:00:00', '2026-08-15 10:00:00', NULL),
  ('Menikmati Keindahan Desa Wisata di Indonesia', 2, 5, 'https://picsum.photos/seed/post36/800/450', 'Desa wisata menawarkan pengalaman yang berbeda: udara sejuk, sawah terhampar, dan keramahan warga setempat. Pengunjung biasanya bisa ikut kegiatan seperti membuat kerajinan atau memasak masakan desa.

Menginap di rumah warga juga membantu perekonomian desa secara langsung.', 'published', '2026-08-03 13:39:00', '2026-08-03 13:39:00', NULL),
  ('Panduan Packing Ringkas untuk Perjalanan Seminggu', 3, 5, 'https://picsum.photos/seed/post37/800/450', 'Pilih pakaian yang mudah dipadupadankan dan cepat kering. Gulung baju agar lebih hemat ruang dan tidak mudah kusut.

Pisahkan barang penting seperti dokumen dan obat pribadi di tas yang mudah dijangkau. Tinggalkan barang yang ragu-ragu kamu pakai.', 'published', '2026-08-13 14:09:00', '2026-09-02 16:09:00', NULL),
  ('Cara Mengatur Itinerari Perjalanan Tanpa Stres', 4, 5, 'https://picsum.photos/seed/post38/800/450', 'Kelompokkan tempat tujuan berdasarkan lokasinya agar tidak menghabiskan waktu di jalan. Batasi dua sampai tiga kegiatan utama per hari.

Sisakan waktu kosong untuk beristirahat atau mengunjungi tempat yang tidak terduga. Perjalanan yang longgar justru sering terasa lebih berkesan.', 'published', '2026-08-19 13:30:00', '2026-08-22 13:30:00', NULL),
  ('Naik Kereta Api Jarak Jauh: Tips agar Nyaman', 2, 5, 'https://picsum.photos/seed/post39/800/450', 'Datanglah lebih awal ke stasiun dan siapkan identitas serta tiket digital. Bawa jaket tipis karena pendingin di gerbong kadang cukup dingin.

Siapkan camilan, pengisi daya, dan hiburan seperti buku atau podcast. Perjalanan panjang akan terasa lebih singkat.', 'published', '2026-08-24 15:30:00', '2026-09-02 15:30:00', NULL),
  ('Menjelajahi Pantai-Pantai Tersembunyi di Nusantara', 6, 5, 'https://picsum.photos/seed/post40/800/450', 'Indonesia memiliki banyak pantai yang masih sepi dengan pasir bersih dan air jernih. Biasanya aksesnya cukup menantang, sehingga keindahannya terjaga.

Bawa bekal dan perlengkapan sendiri karena fasilitas di sana terbatas. Pastikan pula kamu tidak meninggalkan apa pun selain jejak kaki.', 'draft', '2026-08-27 19:21:00', '2026-09-04 22:21:00', NULL),
  ('Etika Berwisata agar Alam Tetap Lestari', 3, 5, 'https://picsum.photos/seed/post41/800/450', 'Wisatawan punya tanggung jawab menjaga tempat yang dikunjungi. Buang sampah pada tempatnya dan jangan memetik tanaman atau mengambil satwa liar.

Hormati adat dan aturan setempat. Sikap sederhana ini membantu tempat wisata tetap indah untuk pengunjung berikutnya.', 'published', '2026-09-03 16:01:00', '2026-09-09 20:01:00', NULL),
  ('Cara Membuat Anggaran Bulanan yang Mudah Dijalankan', 5, 6, 'https://picsum.photos/seed/post42/800/450', 'Catat dulu seluruh pemasukan dan pengeluaranmu selama satu bulan. Dari situ kamu bisa melihat ke mana uang sebenarnya pergi.

Bagi pengeluaran menjadi kebutuhan, keinginan, dan tabungan, lalu tetapkan batas untuk tiap kelompok. Tinjau kembali anggaran setiap bulan.', 'published', '2026-09-09 19:34:00', '2026-09-10 01:34:00', NULL),
  ('Pentingnya Dana Darurat bagi Pekerja Muda', 3, 6, 'https://picsum.photos/seed/post43/800/450', 'Dana darurat adalah tabungan khusus untuk keadaan tak terduga, seperti sakit atau kehilangan pekerjaan. Dengan adanya dana ini, kamu tidak perlu berutang saat musibah datang.

Targetnya umumnya beberapa bulan pengeluaran bulanan. Mulai dari nominal kecil dan simpan di tempat yang mudah dicairkan.', 'published', '2026-09-16 18:55:00', '2026-09-18 23:55:00', NULL),
  ('Mengenal Reksa Dana untuk Pemula', 2, 6, 'https://picsum.photos/seed/post44/800/450', 'Reksa dana mengumpulkan dana dari banyak investor lalu dikelola oleh manajer investasi. Cara ini memudahkan pemula yang belum punya waktu atau pengetahuan memilih instrumen sendiri.

Pahami jenisnya dan sesuaikan dengan tujuan serta toleransi risikomu. Ingat bahwa setiap investasi mengandung risiko.', 'published', '2026-09-24 13:58:00', '2026-09-29 15:58:00', NULL),
  ('Tips Menghindari Utang Konsumtif', 6, 6, 'https://picsum.photos/seed/post45/800/450', 'Utang konsumtif muncul saat kita membeli sesuatu yang bukan kebutuhan dengan uang pinjaman. Cicilan kecil yang menumpuk bisa menjadi beban besar di akhir bulan.

Beri jeda sebelum membeli barang yang tidak mendesak. Jika masih menginginkannya setelah beberapa hari, rencanakan pembeliannya dengan tabungan.', 'draft', '2026-09-30 16:49:00', '2026-10-16 18:49:00', NULL),
  ('Aturan 50/30/20 dalam Mengatur Gaji', 2, 6, 'https://picsum.photos/seed/post46/800/450', 'Aturan ini membagi penghasilan menjadi tiga bagian: 50 persen untuk kebutuhan, 30 persen untuk keinginan, dan 20 persen untuk tabungan atau investasi.

Angkanya bukan harga mati. Sesuaikan dengan kondisimu, yang penting ada porsi yang konsisten disisihkan untuk masa depan.', 'published', '2026-10-03 17:51:00', '2026-10-09 23:51:00', NULL),
  ('Memahami Inflasi dan Dampaknya pada Tabungan', 5, 6, 'https://picsum.photos/seed/post47/800/450', 'Inflasi adalah kenaikan harga barang dan jasa secara umum. Akibatnya, uang yang sama membeli lebih sedikit barang dibanding setahun lalu.

Karena itu, menyimpan uang saja belum tentu cukup. Pertimbangkan instrumen yang imbal hasilnya bisa mengimbangi inflasi sesuai profil risikomu.', 'published', '2026-10-11 19:51:00', '2026-10-18 20:51:00', NULL),
  ('Kebiasaan Kecil yang Membuat Uang Cepat Habis', 3, 6, 'https://picsum.photos/seed/post48/800/450', 'Pengeluaran kecil seperti jajan harian dan langganan yang jarang dipakai terlihat sepele, tetapi jumlahnya bisa besar dalam sebulan.

Periksa riwayat transaksimu dan hentikan hal-hal yang tidak benar-benar memberi manfaat. Uang yang terselamatkan bisa dialihkan ke tabungan.', 'published', '2026-10-17 13:46:00', '2026-10-17 13:46:00', NULL),
  ('Cara Menabung untuk Tujuan Jangka Panjang', 4, 6, 'https://picsum.photos/seed/post49/800/450', 'Tentukan tujuan yang jelas, misalnya uang muka rumah atau biaya pendidikan, lengkap dengan nominal dan waktunya. Tujuan yang konkret membuat kita lebih disiplin.

Atur pemindahan dana otomatis setiap gajian agar menabung menjadi kebiasaan, bukan sisa dari pengeluaran.', 'published', '2026-10-23 12:12:00', '2026-11-11 14:12:00', NULL),
  ('Mengenal Asuransi dan Manfaatnya bagi Keluarga', 2, 6, 'https://picsum.photos/seed/post50/800/450', 'Asuransi membantu mengalihkan risiko finansial akibat kejadian tak terduga, seperti sakit atau kecelakaan. Premi dibayar secara berkala sebagai imbal perlindungan.

Pilih produk sesuai kebutuhan dan kemampuan bayar, serta baca ketentuan dan pengecualiannya dengan teliti sebelum menandatangani.', 'draft', '2026-10-28 13:05:00', '2026-11-04 13:05:00', NULL);

COMMIT;
