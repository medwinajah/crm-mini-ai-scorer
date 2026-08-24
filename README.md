# CRM Mini & AI Lead Scorer (Context-Aware Assistant)

Aplikasi CRM (*Customer Relationship Management*) berbasis *Single Page Application* (SPA) modern yang mengintegrasikan kecerdasan buatan **Google Gemini API** untuk melakukan penilaian otomatis (*Lead Scoring*) terhadap potensi calon pelanggan, serta dilengkapi dengan asisten chatbot analitik yang mampu membaca data langsung dari database internal.

## 🚀 Fitur Utama

- **Modern Monolith Architecture**: Integrasi instan antara Backend (Laravel) dan Frontend (React) tanpa perlu setup REST API terpisah atau konfigurasi CORS yang rumit berkat **Inertia.js (Inertia v2)**.
- **Real-Time Server Validation**: Pengamanan input data yang ketat dari sisi server Laravel yang dialirkan dan ditampilkan secara instan di sisi React tanpa adanya proses *refresh* halaman web.
- **AI Automated Lead Scoring**: Pemanfaatan *Prompt Engineering* tingkat lanjut untuk memaksa model **Gemini 1.5 Flash** menganalisis anggaran finansial pelanggan dan mengembalikan struktur data JSON murni secara patuh untuk langsung diproses oleh Eloquent ORM.
- **Context-Aware AI Chatbot**: Fitur asisten cerdas interaktif melayang (*floating chat*) yang mampu menerima instruksi teks bebas dari pengguna, mengekstrak data aktual dari database via **Eloquent ORM**, dan menyuntikkannya sebagai basis pengetahuan bagi AI untuk menjawab pertanyaan analitik tim sales.
- **Dynamic Tailwind Badging**: Perubahan komponen visual lencana kategori (**HOT**, **WARM**, **COLD**) secara dinamis berdasarkan kalkulasi kematangan skor dari kecerdasan buatan Google Gemini.

## 🛠️ Stack Teknologi

- **Backend**: Laravel 12 (PHP 8.2+)
- **Frontend**: React JS, Tailwind CSS
- **Bridge**: Inertia.js
- **Database**: SQLite (Eloquent ORM)
- **AI Integration**: Google Gemini API via Laravel HTTP Client (Service Pattern Architecture)

## 📁 Arsitektur Kode Berbasis Pola OOP Service Pattern

Proyek ini menerapkan prinsip *Separation of Concerns* (SoC) dengan memisahkan logika bisnis kompleks pihak ketiga ke dalam folder khusus untuk menghindari fenomena *Fat Controller* dan menjaga kode tetap bersih (*Clean Code*):
- `app/Http/Controllers/LeadController.php` - Mengatur alur lalu lintas data, validasi input, dan memicu fungsi respons visual Inertia.
- `app/Services/GeminiAIService.php` - Kelas enkapsulasi utama yang bertugas menyusun cetak biru *prompt*, mengelola komunikasi HTTP dengan Google Cloud API secara aman menggunakan variabel enkripsi `.env`.
- `app/Models/Lead.php` - Representasi arsitektur data, perizinan kolom *mass assignment*, dan manajemen relasi tabel.

## 💻 Cara Menjalankan Proyek Secara Lokal

Jika Anda ingin mencoba menjalankan proyek ini di perangkat lokal Anda, ikuti langkah-barang berikut:

1. Clone repositori ini ke komputer Anda:
   ```bash
   git clone https://github.com/medwinajah/crm-mini-ai-scorer.git
   ```
   *(Catatan: Sesuaikan URL di atas dengan username akun GitHub yang Anda gunakan).*
2. Masuk ke dalam direktori proyek:
   ```bash
   cd crm-mini-ai-scorer
   ```
3. Instal semua dependensi PHP (Composer) dan JavaScript (NPM):
   ```bash
   composer install
   npm install
   ```
4. Salin file template lingkungan sistem:
   ```bash
   cp .env.example .env
   ```
5. Buka file `.env` yang baru dibuat, lalu masukkan API Key Google Gemini Anda di bagian paling bawah:
   ```env
   GEMINI_API_KEY=Isi_Kunci_Rahasia_Gemini_Anda_Disini
   ```
6. Jalankan proses migrasi struktur database:
   ```bash
   php artisan migrate
   ```
7. Nyalakan server backend Laravel dan kompiler aset frontend Vite secara bersamaan di dua tab terminal terpisah:
   ```bash
   # Terminal 1
   php artisan serve

   # Terminal 2
   npm run dev
   ```
8. Akses aplikasi melalui browser Anda di alamat `http://127.0.0.1:8000/leads`.
