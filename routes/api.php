<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\MediaController;
use App\Http\Controllers\UserController;

// Authentication Routes
Route::prefix('auth')->group(function () {

    Route::post('register', [AuthController::class, 'register']);
    Route::post('login', [AuthController::class, 'login']);

    Route::middleware('auth:api')->group(function () {
        Route::get('me', [AuthController::class, 'me']);
        Route::post('logout', [AuthController::class, 'logout']);
    });
});

// Public Routes
Route::apiResource('media', MediaController::class)
    ->parameters(['media' => 'media'])
    ->only(['index', 'show']);

// Protected Routes
Route::middleware('auth:api')->group(function () {

    // User Collection
    Route::get(
        'users/{user}/collection',
        [UserController::class, 'collection']
    );

    Route::post(
        'users/{user}/collection',
        [UserController::class, 'addCollection']
    );

    Route::delete(
        'users/{user}/collection/{media}',
        [UserController::class, 'removeCollection']
    );

    // Creator Only
    Route::middleware('role:creator')->group(function () {

        Route::get('users', [UserController::class, 'index']);

        Route::apiResource('media', MediaController::class)
            ->parameters(['media' => 'media'])
            ->except(['index', 'show']);

        // Creator Studio
        Route::prefix('creator')->name('creator.')->group(function () {
            Route::apiResource('media', MediaController::class)
                ->parameters(['media' => 'media']);
        });
    });
});