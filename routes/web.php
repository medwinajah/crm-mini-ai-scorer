<?php

use App\Http\Controllers\LeadController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('welcome');
})->name('home');

Route::middleware(['auth'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

// AI SERVICE
Route::get("/leads",[LeadController::class,"index"])->name('leads.index');
Route::post("/leads",[LeadController::class,"store"])->name("leads.store");
Route::delete('/leads/{id}',[LeadController::class,"destroy"])->name('leads.destroy');
Route::post("/leads/ask-ai", [LeadController::class, 'askAI'])->name('leads.ask-ai');

require __DIR__.'/settings.php';
require __DIR__.'/auth.php';
