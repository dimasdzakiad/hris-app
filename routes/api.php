<?php

use App\Http\Controllers\Api\AttendanceController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EmployeeController;
use App\Models\Department;
use App\Models\Employee;
use Illuminate\Support\Facades\Route;

// Publik
Route::post('login', [AuthController::class, 'login'])->middleware('throttle:5,1');

// Wajib login
Route::middleware('auth:sanctum')->group(function () {

    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('me', [AuthController::class, 'me']);

    Route::get('departments', fn () => Department::orderBy('name')->get(['id', 'name']));

    // Absensi: semua yang login (pembatasan data dilakukan di controller)
    Route::get('attendance/today', [AttendanceController::class, 'today']);
    Route::post('attendance/clock-in', [AttendanceController::class, 'clockIn']);
    Route::post('attendance/clock-out', [AttendanceController::class, 'clockOut']);
    Route::get('attendance', [AttendanceController::class, 'index']);

    // Admin HR dan Manager: melihat karyawan
    Route::middleware('role:admin_hr,manager')->group(function () {
        Route::get('employee-options', fn () => Employee::orderBy('name')->get(['id', 'name']));
        Route::get('employees', [EmployeeController::class, 'index']);
        Route::get('employees/{employee}', [EmployeeController::class, 'show']);
    });

    // Hanya Admin HR: mengubah data karyawan
    Route::middleware('role:admin_hr')->group(function () {
        Route::post('employees', [EmployeeController::class, 'store']);
        Route::match(['put', 'patch'], 'employees/{employee}', [EmployeeController::class, 'update']);
        Route::delete('employees/{employee}', [EmployeeController::class, 'destroy']);
    });
});