<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateEmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'email' => ['sometimes', 'required', 'email', 'max:255',
                Rule::unique('employees', 'email')->ignore($this->route('employee'))],
            'department_id' => ['sometimes', 'required', 'integer', 'exists:departments,id'],
            'position' => ['sometimes', 'required', 'string', 'max:255'],
            'status' => ['sometimes', 'required', 'in:Aktif,Cuti,Nonaktif'],
            'join_date' => ['sometimes', 'required', 'date'],
        ];
    }
}