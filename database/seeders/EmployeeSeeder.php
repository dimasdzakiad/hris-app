<?php

namespace Database\Seeders;

use App\Models\Department;
use App\Models\Employee;
use Illuminate\Database\Seeder;

class EmployeeSeeder extends Seeder
{
    public function run(): void
    {
        $rows = [
            ['Budi Santoso', 'budi@nusantara.com', 'IT', 'Backend Developer', 'Aktif', '2023-02-15'],
            ['Siti Aminah', 'siti@nusantara.com', 'HR', 'HR Manager', 'Aktif', '2021-07-01'],
            ['Rizky Pratama', 'rizky@nusantara.com', 'IT', 'Frontend Developer', 'Cuti', '2024-01-10'],
            ['Dewi Lestari', 'dewi@nusantara.com', 'Keuangan', 'Akuntan', 'Aktif', '2022-05-20'],
            ['Andi Wijaya', 'andi@nusantara.com', 'Operasional', 'Supervisor', 'Aktif', '2020-11-03'],
            ['Rina Marlina', 'rina@nusantara.com', 'Keuangan', 'Staf Keuangan', 'Nonaktif', '2019-09-12'],
            ['Fajar Nugroho', 'fajar@nusantara.com', 'IT', 'DevOps Engineer', 'Aktif', '2023-08-28'],
            ['Maya Anggraini', 'maya@nusantara.com', 'Operasional', 'Staf Gudang', 'Aktif', '2024-03-04'],
        ];

        foreach ($rows as [$name, $email, $department, $position, $status, $joinDate]) {
            Employee::updateOrCreate(
                ['email' => $email],
                [
                    'name' => $name,
                    'department_id' => Department::where('name', $department)->value('id'),
                    'position' => $position,
                    'status' => $status,
                    'join_date' => $joinDate,
                ]
            );
        }
    }
}