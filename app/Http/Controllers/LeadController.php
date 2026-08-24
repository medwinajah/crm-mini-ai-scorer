<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Services\GeminiAIService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class LeadController extends Controller
{
    public function index(){
        // Ambil data lead terbaru
        $leads = Lead::latest()->get();

        // Mengambalikan hasil kepada react
        return Inertia::render('Lead/Index',[
            "leads"=>$leads,
        ]);

    }

    // Proses Data
    public function store(Request $request, GeminiAIService $aiService){
        // Validasi inputan
      $validasi =  $request->validate([
            'full_name'=>'required|string|min:3|max:50',
            'estimed_budget'=>"required|numeric|min:100000",
        ],[
            'full_name.required'=>"Nama lengkap wajib diisi",
            'full_name.min'=>"Nama minimal harus 3 karakter",
            'estimed_budget.required'=>"Anggaran wajib di isi",
            'estimed_budget.numeric'=>"Anggaran harus berupa angka",
            'estimed_budget.min'=>"Anggaran minimal adalah Rp. 100.000"
        ]);

        // Kirim data lolos validasi ke Service AI dan Tangkap hasilnya
        $aiResult = $aiService->analyzLeadData($validasi);
    
        // Simpan  data gabungan AI ke database
        Lead::create([
            'full_name'=>$validasi['full_name'],
            'estimed_budget'=>$validasi['estimed_budget'],
            'ai_category'=> $aiResult['category'] ?? 'COLD',
            'ai_reasoning'=>$aiResult['reason'] ?? 'Gagal menganalisis data.',
        ]);

        // Kembali kehalaman utama
        return redirect()->route('leads.index')->with('success','Calon pelanggan berhasil dianalisis secara cerdas oleh AI Google Gemini!');
    }

    // Handle hapus data
    public function destroy($id){
        $hasilData = Lead::findOrFail($id);
        if($hasilData){
            $hasilData->delete();
            return redirect()->route('leads.index')->with('success','Data berhasil dihapus dari sistem secara permanen!');
        }
        else{
            return redirect()->route('leads.index')->with('error','Mohon maaf data tidak berhasil dihapus!');
        }
    }

    // Handle pertanyaan kepada AI
    public function askAI(Request $request, GeminiAIService $aiService){
        $validasi = $request->validate([
            'question'=>'required|string|min:3|max:255',
        ],[
            'question.required'=>'Pesan pertanyaan wajib di isi!',
            'question.string'=>'Pertanyaan harus berupa string huruf!',
            'question.min'=>'Minimum karakter pertanyaan harus terdiri dari 3 karakter!',
            'question.max'=>"Maximum pertanyaan terdiri dari 255 karakter!",
        ]);

        // Ambil data aktual dari AI
        $leadData = Lead::select('full_name','estimed_budget','ai_category')->get()->toArray();

        // Kirim pertanyaan dan data kepada ai
        $aiAnswer = $aiService->askGeminiAboutData($validasi['question'], $leadData);

        // Kembalikan ke halaman sebelumnya membawa hasil jawaban dari AI
        return redirect()->back()->with('ai_answer', $aiAnswer);
    }
}
