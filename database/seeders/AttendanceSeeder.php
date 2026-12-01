<?php

namespace Database\Seeders;

use App\Models\Attendance;
use App\Models\Employee;
use Illuminate\Database\Seeder;

class AttendanceSeeder extends Seeder
{
    public function run(): void
    {
        // Tiga akun demo dikosongkan untuk hari ini, supaya bisa mencoba Clock In
        $demoEmails = ['budi@nusantara.com', 'siti@nusantara.com', 'andi@nusantara.com'];

        $employees = Employee::whereNotIn('status', ['Nonaktif', 'Cuti'])->get();

        $start = now()->subMonthNoOverflow()->startOfMonth();
        $end = now()->startOfDay();

        for ($day = $start; $day->lte($end); $day = $day->copy()->addDay()) {
            if ($day->isWeekend()) {
                continue;
            }

            foreach ($employees as $employee) {
                $isToday = $day->isToday();

                if ($isToday && in_array($employee->email, $demoEmails, true)) {
                    continue;
                }
                if (! $isToday && random_int(1, 100) <= 6) {
                    continue; // sekitar 6% hari tidak hadir
                }

                $in = $day->copy()->setTime(7, 45)->addMinutes(random_int(0, 105));
                $out = $day->copy()->setTime(16, 30)->addMinutes(random_int(0, 90));

                Attendance::updateOrCreate(
                    ['employee_id' => $employee->id, 'date' => $day->toDateString()],
                    [
                        'clock_in' => $in->format('H:i:s'),
                        'clock_out' => $isToday ? null : $out->format('H:i:s'),
                        'status' => $in->format('H:i:s') > Attendance::WORK_START ? 'Terlambat' : 'Hadir',
                    ]
                );
            }
        }
    }
}