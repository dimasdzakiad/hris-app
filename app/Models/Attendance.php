<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Attendance extends Model
{
    // Masuk setelah jam ini dianggap terlambat (ubah sesuai kebijakan)
    public const WORK_START = '09:00:00';

    protected $fillable = ['employee_id', 'date', 'clock_in', 'clock_out', 'status', 'note'];

    protected function casts(): array
    {
        return [
            'date' => 'date',
        ];
    }

    public function employee(): BelongsTo
    {
        return $this->belongsTo(Employee::class);
    }
}