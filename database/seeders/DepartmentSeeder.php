<?php

namespace Database\Seeders;

use App\Models\Department;
use Illuminate\Database\Seeder;

class DepartmentSeeder extends Seeder
{
    public function run(): void
    {
        foreach (['IT', 'Operasional', 'Keuangan', 'HR'] as $name) {
            Department::firstOrCreate(['name' => $name]);
        }
    }
}