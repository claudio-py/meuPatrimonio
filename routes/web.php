<?php

use App\Http\Controllers\ProfileController;
use App\Http\Controllers\CategoriaController;
use App\Http\Controllers\MarcaController;
use App\Http\Controllers\ItemController;
use App\Http\Controllers\AdminLogController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\WorkspaceController;
use App\Http\Controllers\InvitationController;
use App\Http\Controllers\MasterAdminController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render('Welcome', [
        'canLogin' => Route::has('login'),
        'canRegister' => Route::has('register'),
        'laravelVersion' => Application::VERSION,
        'phpVersion' => PHP_VERSION,
    ]);
});

// Master Admin routes (platform owner only)
Route::middleware(['auth', 'master_admin'])->prefix('master-admin')->name('master-admin.')->group(function () {
    Route::get('/dashboard', [MasterAdminController::class, 'dashboard'])->name('dashboard');
});

// Workspace management (requires auth but not workspace context)
Route::middleware('auth')->group(function () {
    Route::get('/workspaces', [WorkspaceController::class, 'index'])->name('workspaces.index');
    Route::get('/workspaces/create', [WorkspaceController::class, 'create'])->name('workspaces.create');
    Route::post('/workspaces', [WorkspaceController::class, 'store'])->name('workspaces.store');
    Route::get('/workspaces/{workspace}/edit', [WorkspaceController::class, 'edit'])->name('workspaces.edit');
    Route::put('/workspaces/{workspace}', [WorkspaceController::class, 'update'])->name('workspaces.update');
    Route::post('/workspaces/{workspace}/switch', [WorkspaceController::class, 'switch'])->name('workspaces.switch');

    // Invitations (user-level, not workspace-specific)
    Route::get('/invitations', [InvitationController::class, 'pending'])->name('invitations.index');
    Route::post('/invitations/{invitation}/accept', [InvitationController::class, 'accept'])->name('invitations.accept');
    Route::post('/invitations/{invitation}/decline', [InvitationController::class, 'decline'])->name('invitations.decline');
    Route::get('/invitations/count', [InvitationController::class, 'count'])->name('invitations.count');
});

// Routes that require workspace context
Route::middleware(['auth', 'workspace'])->group(function () {
    Route::get('/dashboard', function () {
        return Inertia::render('Dashboard');
    })->name('dashboard');

    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');

    // Categorias
    Route::resource('categorias', CategoriaController::class)->except(['show']);

    // Marcas
    Route::resource('marcas', MarcaController::class)->except(['show']);

    // Items
    Route::resource('items', ItemController::class);

    // User management (admin only within workspace)
    Route::middleware('admin')->group(function () {
        Route::get('/users', [UserController::class, 'index'])->name('users.index');
        Route::get('/users/create', [UserController::class, 'create'])->name('users.create');
        Route::get('/users/{user}/edit', [UserController::class, 'edit'])->name('users.edit');
        Route::put('/users/{user}', [UserController::class, 'update'])->name('users.update');
        Route::delete('/users/{user}', [UserController::class, 'destroy'])->name('users.destroy');
        Route::post('/users/{user}/toggle-status', [UserController::class, 'toggleStatus'])->name('users.toggle-status');
        
        // Invitation management within workspace
        Route::get('/users/search', [InvitationController::class, 'searchUsers'])->name('users.search');
        Route::post('/users/invite', [InvitationController::class, 'invite'])->name('users.invite');
        Route::delete('/invitations/{invitation}/cancel', [UserController::class, 'cancelInvite'])->name('invitations.cancel');
    });

    // Admin routes (logs)
    Route::middleware('admin')->prefix('admin')->name('admin.')->group(function () {
        Route::get('/logs', [AdminLogController::class, 'index'])->name('logs.index');
        Route::get('/logs/{log}', [AdminLogController::class, 'show'])->name('logs.show');
    });
});

require __DIR__.'/auth.php';
