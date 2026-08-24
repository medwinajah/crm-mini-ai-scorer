<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lead extends Model
{
    protected $table="leads";
    protected $fillable = ["full_name","estimed_budget","ai_category","ai_reasoning"];
}
