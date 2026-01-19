<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable, SoftDeletes;

    protected $fillable = [
        'nome',
        'cpf',
        'email',
        'password',
        'role',
        'cod_funcionario',
        'active',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'email_verified_at' => 'datetime',
            'password' => 'hashed',
        ];
    }

    public function isSuperAdmin(): bool
    {
        return $this->role === 'super_admin';
    }

    public function isAdmin(): bool
    {
        return $this->role === 'admin';
    }

    public function canAccessLogs(): bool
    {
        return $this->isSuperAdmin() || $this->isAdmin();
    }

    public function canManageUsers(): bool
    {
        return $this->isSuperAdmin() || $this->isAdmin();
    }

    public function canCreateAdmin(): bool
    {
        return $this->isSuperAdmin();
    }

    public function isGestor(): bool
    {
        return $this->role === 'gestor_de_estoque';
    }

    public function isActive(): bool
    {
        return $this->active;
    }

    public function logs(): HasMany
    {
        return $this->hasMany(Log::class);
    }

    public function createdMarcas(): HasMany
    {
        return $this->hasMany(Marca::class, 'created_by');
    }

    public function createdCategorias(): HasMany
    {
        return $this->hasMany(Categoria::class, 'created_by');
    }

    public function createdItems(): HasMany
    {
        return $this->hasMany(Item::class, 'created_by');
    }
}
