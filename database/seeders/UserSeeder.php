<?php

namespace Database\Seeders;

use App\Models\Employee;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        // Peran khusus; selain ini otomatis "employee"
        $roles = [
            'siti@nusantara.com' => 'admin_hr',
            'andi@nusantara.com' => 'manager',
        ];

        foreach (Employee::all() as $employee) {
            $user = User::firstOrNew(['email' => $employee->email]);

            $user->forceFill([
                'name' => $employee->name,
                'password' => Hash::make('password'),
                'role' => $roles[$employee->email] ?? 'employee',
            ])->save();

            $employee->forceFill(['user_id' => $user->id])->save();
        }
    }
}