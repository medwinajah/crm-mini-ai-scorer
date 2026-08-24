<?php
namespace App\Services;

use Illuminate\Support\Facades\Http;
use Pest\Mutate\Event\Events\Test\Outcome\Timeout;

class GeminiAIService{

    protected string $apikey = "";
    protected string $apiUrl ="";

    public function __construct()
    {
        $this->apikey = config('services.gemini.key');
        $this->apiUrl = "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent";
    }

    // Fungsi Utama Mengirimkan Data Ke Google Gemini
    public function analyzLeadData(array $leadData){
        // Teknik Prompt Enginering, JSON Murni
        $promt = "Kamu adalah sistem AI Lead Scorer profesional untuk CRM Perusahaan. Tugasmu adalah menganalisis data calon pelanggan berikut:
        -Nama Lengkap: {$leadData['full_name']}
        -Anggaran Finansial: Rp ". number_format($leadData['estimed_budget'],0,',','.')."

        Berikan analisis kelayakan closing secara objektif. Balas HANYA dalam format JSON mentah tanpa membungkusnya dalam kode markdown (JANGAN gunakan tanda ```json atau ```), dengan struktur properti persis seperti ini:
        {
            \"score\":(berikan nilai angka dari 0 sampai 100 berdasarkan besaran budget dan potensi transaksi),
            \"category\": \"(Tentukan salah satu kategori string ini secara tegas: HOT, WARM, COLD)\",
            \"reason\": \"(Tentukan alasan singkat maksimal 2 kalimat saja kenapa kamu memberikan skor dan kategori tersebut dalam bahasa Indonesia)\"
        }";

        // Melakukan API Call ke Google Cloud Menggunakan HTTP Client bawaan Laravel
        $url = $this->apiUrl.($this->apikey?"?key={$this->apikey}":"");

        $response = Http::withHeaders([
            'Content-Type'=>'application/json',
        ])->timeout(120)
        ->post($url,[
            'contents'=>[
                [
                'parts'=>[
                    ['text'=>$promt]
                ]
               ]
            ]
        ]);

        // Validasi Respon dari Google

        if($response->successful()){
            $rawText = $response->json()['candidates'][0]['content']['parts'][0]['text'] ?? '';

            // Antisipasi Jika AI Melanggar aturan dan tetap menyertakan tag markdown ```json
             $cleanJson = trim(str_replace(['```json','```'],'',$rawText));

            //  Mengubah string JSON dari AI menjadi array PHP asli bisa dibaca oleh ORM
            return json_decode($cleanJson, true) ?? $this->fallbackResponse();
       }

            //Jika API Google error atau kuota habis, jalankan response cadangan
        return $this->fallbackResponse();

        // Response cadangan jika konekis internet terputus atau server AI down          
}

    private function fallbackResponse(): array{
            return [
                'score'=>0,
                'category'=>'COLD',
                'reason'=>'Sistem gagal terhubung dengan kecerdasan buatan Google Gemini',
            ];
        }

    // Handle pertanyaan
    public function askGeminiAboutData(string $userQuestin, array $data){
        // Mengubah array database menjadi JSON agar mudah dibaca oleh AI
        $dataContext= json_encode($data, JSON_PRETTY_PRINT);

        // Menyusun prompt dan menyuntikan data database sebagai basis pengetahuan kepada AI
        $prompt = "Kamu adalah asisten analisis CRM Pintar. Berikut adalah data calon pelanggan (Leads) saat ini yang diambil langsung dari database internal kami: 

        ===== DATA DATABASE ====
        {$dataContext}
        ========================
        
        Tugasmu adalah menjawab pertanyaan dari tim penjualan berikut berdasarkan DATA DATABASE di atas secara akurat dan objektif:
        Pertanyaan: \"{$userQuestin}\"

        Aturan Jawaban:
        1. Jawab menggunakan Bahasa Indonesia yang ramah, profesional, dan ringkas (maksimal 3-4 kalimat).
        2. Jika pertanyaan meminta kalkulasi (seperti siap yang paling besar, total budget, atau jumlah orang), hitunglah dengan teliti berdasarkan data diatas.
        3. Jika data yang ditanyakan tidak ada di database, katakan dengan sopan bahwa data tersebut tidak ditemukan.
        4. Jika pertanyaan TIDAK ADA DI DATA DATABASE atau TIDAK BERKAITAN DENGAN DATA DATABASE balaslah dengan sopan bahwasannya kamu tidak di program untuk menjawab hal diluar jawaban dari DATA DATABASE!";
        
        $url = $this->apiUrl.($this->apikey?"?key={$this->apikey}":"");
        $result = Http::withHeaders([
            "Content-Type"=>"application/json",
        ])->timeout(360)->post($url,[
            'contents'=>[
                [
                    'parts'=>[
                        ["text"=>$prompt]
                    ]
                ]
            ]
        ]);
        
        try{

         if($result->successful()){
            return $result->json()['candidates'][0]['content']['parts'][0]['text'] ?? 'Maaf, AI tidak memberikan jawaban';
        }
        return 'Gagal terhubung dengan kecerdasan buatan Google Gemini';

        }catch(\Exception $er){
            return "Masalah sambungan terdeteksi!";
        }
       

    }
}