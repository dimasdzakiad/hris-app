<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EmployeeController;
use App\Models\Department;
use Illuminate\Support\Facades\Route;

// Publik: siapa saja boleh mencoba login (dibatasi 5x per menit)
Route::post('login', [AuthController::class, 'login'])->middleware('throttle:5,1');

// Wajib login (punya token)
Route::middleware('auth:sanctum')->group(function () {

    Route::post('logout', [AuthController::class, 'logout']);
    Route::get('me', [AuthController::class, 'me']);

    Route::get('departments', fn () => Department::orderBy('name')->get(['id', 'name']));

    // Admin HR dan Manager boleh MELIHAT karyawan
    Route::middleware('role:admin_hr,manager')->group(function () {
        Route::get('employees', [EmployeeController::class, 'index']);
        Route::get('employees/{employee}', [EmployeeController::class, 'show']);
    });

    // Hanya Admin HR yang boleh MENGUBAH data
    Route::middleware('role:admin_hr')->group(function () {
        Route::post('employees', [EmployeeController::class, 'store']);
        Route::match(['put', 'patch'], 'employees/{employee}', [EmployeeController::class, 'update']);
        Route::delete('employees/{employee}', [EmployeeController::class, 'destroy']);
    });
});