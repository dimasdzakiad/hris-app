<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class AttendanceResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        $minutes = $this->clock_out
            ? intdiv(strtotime($this->clock_out) - strtotime($this->clock_in), 60)
            : null;

        return [
            'id' => $this->id,
            'date' => $this->date->format('Y-m-d'),
            'clock_in' => substr($this->clock_in, 0, 5),
            'clock_out' => $this->clock_out ? substr($this->clock_out, 0, 5) : null,
            'work_minutes' => $minutes,
            'status' => $this->status,
            'employee' => $this->whenLoaded('employee', fn () => [
                'id' => $this->employee->id,
                'name' => $this->employee->name,
                'department' => $this->employee->department?->name,
            ]),
        ];
    }
}