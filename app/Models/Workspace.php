<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Support\Str;

class Workspace extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = [
        'nome',
        'slug',
        'descricao',
        'owner_id',
        'active',
    ];

    protected $casts = [
        'active' => 'boolean',
    ];

    protected static function boot()
    {
        parent::boot();

        static::creating(function ($workspace) {
            if (empty($workspace->slug)) {
                $workspace->slug = Str::slug($workspace->nome) . '-' . Str::random(6);
            }
        });
    }

    public function owner(): BelongsTo
    {
        return $this->belongsTo(User::class, 'owner_id');
    }

    public function members(): BelongsToMany
    {
        return $this->belongsToMany(User::class, 'workspace_user')
            ->withPivot(['role', 'active'])
            ->withTimestamps();
    }

    public function activeMembers(): BelongsToMany
    {
        return $this->members()->wherePivot('active', true);
    }

    public function admins(): BelongsToMany
    {
        return $this->activeMembers()->wherePivot('role', 'admin');
    }

    public function gestores(): BelongsToMany
    {
        return $this->activeMembers()->wherePivot('role', 'gestor_de_estoque');
    }

    public function marcas(): HasMany
    {
        return $this->hasMany(Marca::class);
    }

    public function categorias(): HasMany
    {
        return $this->hasMany(Categoria::class);
    }

    public function items(): HasMany
    {
        return $this->hasMany(Item::class);
    }

    public function logs(): HasMany
    {
        return $this->hasMany(Log::class);
    }

    public function isOwner(User $user): bool
    {
        return $this->owner_id === $user->id;
    }

    public function getMemberRole(User $user): ?string
    {
        if ($this->isOwner($user)) {
            return 'owner';
        }

        $membership = $this->members()->where('user_id', $user->id)->first();
        return $membership ? $membership->pivot->role : null;
    }

    public function hasMember(User $user): bool
    {
        return $this->isOwner($user) || $this->members()->where('user_id', $user->id)->exists();
    }

    public function canUserManageUsers(User $user): bool
    {
        if ($this->isOwner($user)) {
            return true;
        }

        $role = $this->getMemberRole($user);
        return $role === 'admin';
    }

    public function canUserAccessLogs(User $user): bool
    {
        if ($this->isOwner($user)) {
            return true;
        }

        $role = $this->getMemberRole($user);
        return $role === 'admin';
    }
}
