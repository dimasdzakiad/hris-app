<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\AttendanceResource;
use App\Models\Attendance;
use App\Models\Employee;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Carbon;

class AttendanceController extends Controller
{
    // Data karyawan milik akun yang sedang login
    private function currentEmployee(Request $request): Employee
    {
        $employee = $request->user()->employee;

        abort_if(! $employee, 422, 'Akun ini belum terhubung ke data karyawan.');

        return $employee;
    }

    // Status absensi hari ini + jam server
    public function today(Request $request)
    {
        $employee = $this->currentEmployee($request);

        $attendance = Attendance::where('employee_id', $employee->id)
            ->where('date', now()->toDateString())
            ->first();

        return response()->json([
            'server_time' => now()->toIso8601String(),
            'work_start' => substr(Attendance::WORK_START, 0, 5),
            'attendance' => $attendance ? new AttendanceResource($attendance) : null,
        ]);
    }

    public function clockIn(Request $request)
    {
        $employee = $this->currentEmployee($request);

        $now = now();
        $time = $now->format('H:i:s');

        try {
            $attendance = Attendance::create([
                'employee_id' => $employee->id,
                'date' => $now->toDateString(),
                'clock_in' => $time,
                'status' => $time > Attendance::WORK_START ? 'Terlambat' : 'Hadir',
            ]);
        } catch (UniqueConstraintViolationException $e) {
            abort(409, 'Anda sudah clock in hari ini.');
        }

        return (new AttendanceResource($attendance))->response()->setStatusCode(201);
    }

    public function clockOut(Request $request)
    {
        $employee = $this->currentEmployee($request);

        $attendance = Attendance::where('employee_id', $employee->id)
            ->where('date', now()->toDateString())
            ->first();

        abort_if(! $attendance, 422, 'Anda belum clock in hari ini.');
        abort_if($attendance->clock_out, 409, 'Anda sudah clock out hari ini.');

        $attendance->update(['clock_out' => now()->format('H:i:s')]);

        return new AttendanceResource($attendance);
    }

    // Rekap per bulan. Admin/Manager: semua karyawan. Karyawan: hanya miliknya.
    public function index(Request $request)
    {
        $request->validate([
            'month' => ['nullable', 'date_format:Y-m'],
            'employee_id' => ['nullable', 'integer'],
        ]);

        $user = $request->user();

        $start = Carbon::parse(($request->query('month') ?: now()->format('Y-m')) . '-01');
        $end = $start->copy()->endOfMonth();

        $query = Attendance::with('employee.department')
            ->whereBetween('date', [$start->toDateString(), $end->toDateString()]);

        if ($user->role === 'employee') {
            // Karyawan dipaksa hanya melihat datanya sendiri, parameter employee_id diabaikan
            $query->where('employee_id', $user->employee?->id ?? 0);
        } elseif ($request->filled('employee_id')) {
            $query->where('employee_id', $request->integer('employee_id'));
        }

        // Ringkasan dihitung di database atas SEMUA data bulan itu (bukan hanya satu halaman)
        $stats = (clone $query)->toBase()->selectRaw("
            count(*) as total,
            coalesce(sum(case when status = 'Terlambat' then 1 else 0 end), 0) as late,
            avg(extract(epoch from (clock_out - clock_in))) / 60 as avg_minutes
        ")->first();

        $records = $query
            ->orderByDesc('date')
            ->orderBy('clock_in')
            ->paginate(15)
            ->withQueryString();

        return AttendanceResource::collection($records)->additional([
            'summary' => [
                'total' => (int) $stats->total,
                'late' => (int) $stats->late,
                'avg_minutes' => (int) round($stats->avg_minutes ?? 0),
            ],
        ]);
    }
}