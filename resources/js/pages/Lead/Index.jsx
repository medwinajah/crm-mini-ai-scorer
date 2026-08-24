import {React,  useEffect, useState } from "react";
import { useForm, usePage, Head } from "@inertiajs/react";

export default function Index({leads}){
    // Tangkap fles session
    const {flash} = usePage().props;

    const [status, setStatus]= useState(false);
    const [statusOnline, setStatusOnline]= useState(true);
    const [onAsk,setOnAsk]=useState(true);

    // Kontrol inputan 
    const {data, setData, post, errors,reset, delete: destroy, processing} = useForm({
        full_name :'',
        estimed_budget:'',
    });

    const aiForm = useForm({
        question:'',
    });

    // Fungsi ketika tombol submit diklik
    const handleSubmit = (e)=>{
        e.preventDefault();
        
        // Kirim data post ke route leads.store
        post(route('leads.store'),{
            onSuccess: ()=> reset(), // Jika sukses disimpan kosongkan inputan
        });
        setStatus(true);
    }

    // Handle Delete 
    const handleDelete=(id)=>{

        let confirmDelete = confirm('Apakah anda yakin ingin mengahpus data ini?');
        if(confirmDelete){
           destroy(route('leads.destroy',id));
           setStatus(true);
        }else{
            console.log("Item tidak berhasil dihapus!");
        }
    }

    // Handle Delete info session
    const handleDeleteInfoSession=(e)=>{
            e.stopPropagation();
            setStatus(false);
    }

    // Handle status online offline
    useEffect(()=>{
        
        function handleOnline(){
            setStatusOnline(true);
        }
        function handleOffline(){
            setStatusOnline(false);
        }

        window.addEventListener('online',handleOnline);
        window.addEventListener('offline',handleOffline);
        console.log("Hallo");
        return (()=>{
            window.removeEventListener('online',handleOnline);
            window.removeEventListener('offline',handleOffline);
        });
    },[])

    // Handle open & close tampilan pertanyaan
    const handleOpenCloseAskAI = ()=>{
        setOnAsk(!onAsk);
    }

    // Handle ASK AI
    const handleAskAI=(e)=>{
        e.preventDefault();
        aiForm.post(route('leads.ask-ai'),{
            onSuccess: ()=>aiForm.reset('question'),
        });
    }

    return(
        <>
            <div className="max-w-4xl mx-auto p-6 font-sans overflow-hidden bg-white shadow-xl mt-4 border rounded-lg border-slate-300-100 relative mb-4">

                {/* Icon online atau offline */}
               <div className={`w-8 h-7 px-2.5 ${statusOnline ? 'bg-green-500':'bg-red-600'} rounded-full absolute top-2 right-2 shadow-2xl shadow-green-500 flex items-center text-xs font-semibold text-green-200`}>{statusOnline ? "on" : "off"}</div>

                <Head title="CRM Mini AI"/>
                <h1 className="text-3xl font-bold text-gray-800 mb-4 text-center ">CRM MINI & AI Lead Scorer</h1>

                {/* Notifikasi Flas session */}

                {/* {flash.success && ( */}
                    <div className={` ${flash.success && status ? 'translate-0 mb-4':'translate-x-[200%] mb-0 '} p-4 bg-linear-to-tr from-green-500 from-30%  to-green-700 to-70% text-green-100 font-semibold rounded-lg shadow-sm border border-green-200 transition flex justify-between items-center`}> 
                       <div> {flash.success}
                        </div>
                        <button className="bg-green-700 shadow-sm shadow-green-300 h-8 rounded-lg px-4 font-semibold hover:bg-green-500" onClick={handleDeleteInfoSession}> x </button>
                    </div>
                {/* )} */}

                {flash.error && (
                    <div className="mb-4 p-4 bg-linear-to-l from-red-500 via-red-600 to-red-700 text-red-200 border border-red-300">
                        {flash.error}
                    </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Form Inputan Data Calon Pelanggan */}
                    <div className="bg-linear-to-l from-green-700 from-20% via-green-400 via-60% to-green-500 to-20% p-6 rounded-xl shadow-md ring-3 ring-green-500 hover:ring-green-600/60 h-fit">
                        <h2 className="text-lg font-semibold text-white mb-4">Tambah Calon Pelanggan</h2>

                        {/* FORM  */}
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="nama" className="block text-sm font-medium text-gray-600">Nama Lengkap</label>
                                <input type="text" id="nama" 
                                value={data.full_name}
                                onChange={e=>setData('full_name',e.target.value)}
                                className={`w-full mt-1 p-2 border rounded-lg focus:outline-none focus:ring-2 ${errors.full_name? 'border-red-500 focus:ring-red-200':'border-gray-300 focus:ring-blue-200'}`}
                                placeholder="Masukan nama lengkap anda"
                                />

                                {/* Validasi error */}
                                {errors.full_name && (
                                    <p className="text-xs text-red-500 mt-1">{errors.full_name}</p>)}
                            </div>

                            <div>
                                    <label htmlFor="budget" className="block text-sm font-medium text-gray-600">
                                    Anggaran Pembelian (Rp)
                                    </label>
                                    <input type="number" 
                                    value={data.estimed_budget}
                                    onChange={e=>setData('estimed_budget',e.target.value)}
                                    className={`w-full mt-1 p-2 border rounded-lg focus:outline-none focus:ring-2 ${errors.estimed_budget? 'border-red-500 focus:ring-red-200':'border-gray-300 focus:ring-blue-200'}`}
                                    placeholder="Contoh: 1500000"
                                    />
                                 
                                 {/* Validasi Error */}
                                 {errors.estimed_budget && (
                                    <p className="text-xs text-red-500 mt-1">{errors.estimed_budget}</p>
                                 )}
                            </div>

                            <button type="submit" disabled={processing} className="w-full bg-linear-to-r from-green-700 from-40% to-green-600 to-60% text-white hover:ring-3 hover:ring-green-400 hover:-translate-y-1.5 p-2 rounded-lg font-medium transition disabled:bg-gray-400">{processing ? 'Memproses...':'Simpan Pelanggan'}
                            </button>
                        </form>
                    </div>

                    {/* Daftar Lead Yang Sudah Masuk */}
                    <div className="md:col-span-2 space-y-4 bg-slate-100 rounded-lg shadow-xl border border-green-400 p-4">
                        <h2 className="text-xl font-semibold text-green-800">Daftar Calon Pelanggan
                            <span className="text-xs block font-medium">Menampilkan daftar seluruh pelanggan yang terdaftar</span>
                        </h2>

                        {leads.lenght === 0 ? (
                            <p className="text-gray-500 italic bg-gray-50 p-4 text-center rounded-lg border">Belum ada data pelanggan masuk</p>
                        ):(
                            leads.map((lead)=>(
                                <div key={lead.id} className="flex flex-col relative">
                                <div className={`${lead.ai_category == "HOT"?'bg-linear-to-r bg-blue-700 via-blue-800 to-blue-900':(lead.ai_category == "WARM"?'bg-linear-to-r bg-amber-600 to-amber-700':'bg-linear-to-r bg-yellow-500 to-yellow-700')} p-5 rounded-xl shadow border-gray-100 flex justify-between items-start`}>
                                    <div>
                                        <h3 className="text-lg font-bold text-gray-100">{lead.full_name}</h3>
                                        <p className="text-sm text-slate-200 font-medium px-3 py-2 border rounded-lg w-fit shadow-2xl shadow-amber-100">
                                            Budget: Rp {parseInt(lead.estimed_budget).toLocaleString("id-ID",{styles:"currency",currency:"IDR"})}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-2 bg-transparent p-2 rounded-lg text-slate-100 border"><b> Alasan AI: </b> {lead.ai_reasoning}</p>
                                    </div>
                                    <span className="px-3 py-1 bg-yellow-100 text-yellow-700 font-bold text-xs rounded-full uppercase tracking-wide shadow-sm">
                                        {lead.ai_category}
                                    </span>                  
                                </div>
                                <div className="flex items-center justify-end text-xs absolute -bottom-3 right-1">
                                    <button className="px-3 rounded-full h-10 bg-red-600 text-slate-100 font-bold hover:bg-red-700 transition" onClick={()=>handleDelete(lead.id)}>Hapus</button>
                                </div>

                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
            <div className="w-80 md:w-100 md:top-[230px]  rounded-lg fixed top-[210px] right-0.5 z-10 overflow-hidden transition">
                <div className={`relative p-2  h-100 overflow-y-auto bg-slate-100 shadow-xl ${onAsk ? 'block':'hidden'} transition`}>
                   
                       {flash.ai_answer && (
                        <div className="bg-slate-200 p-2 rounded-lg w-fit h-80 overflow-y-auto">
                            {flash.ai_answer}
                        </div>
                       )}
                    
                        <form onSubmit={handleAskAI} className="absolute bottom-3.5 flex justify-between gap-2 ps-8">
                            <label htmlFor="" className="w-full">
                                <input type="text" className="w-full p-2 rounded border border-slate-400 focus:border-none focus:outline-0 focus:ring-2 focus:ring-green-500" placeholder="Input your ask" value={aiForm.data.question} onChange={e=>aiForm.setData('question',e.target.value)}/>
                          </label>
                            <button type="submit" className="h-10 px-4 bg-linear-to-r from-green-500 to-green-700 font-semibold text-slate-100 rounded-xl hover:bg-green-800 hover:-translate-y-0.5 transition">Kirim</button>
                        </form>
                </div>
                <div className="mt-2 flex justify-end px-4">
                    <button className={`h-10 px-4  border rounded-full bg-gray-300 ${onAsk ? '':'mt-[400px] me-1'}`} onClick={handleOpenCloseAskAI}>{onAsk ? "Close":"Open"}</button>
                </div>
            </div>
        </>
    );
}