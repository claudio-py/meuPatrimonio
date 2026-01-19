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

    public function isAdmin(): bool
    {
        return $this->role === 'admin_root';
    }

    public function isGestor(): bool
    {
        return $this->role === 'gestor_de_estoque';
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
