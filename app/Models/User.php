<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsToMany;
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
            'active' => 'boolean',
        ];
    }

    public function isActive(): bool
    {
        return $this->active;
    }

    // Workspace relationships
    public function ownedWorkspaces(): HasMany
    {
        return $this->hasMany(Workspace::class, 'owner_id');
    }

    public function workspaces(): BelongsToMany
    {
        return $this->belongsToMany(Workspace::class, 'workspace_user')
            ->withPivot(['role', 'active'])
            ->withTimestamps();
    }

    public function activeWorkspaces(): BelongsToMany
    {
        return $this->workspaces()->wherePivot('active', true);
    }

    public function allWorkspaces()
    {
        // Get both owned and member workspaces
        $owned = $this->ownedWorkspaces()->where('active', true)->get()->map(function ($ws) {
            $ws->role = 'owner';
            return $ws;
        });
        
        $member = $this->activeWorkspaces()->where('workspaces.active', true)->get()->map(function ($ws) {
            $ws->role = $ws->pivot->role;
            return $ws;
        });
        
        return $owned->merge($member)->unique('id');
    }

    public function getRoleInWorkspace(Workspace $workspace): ?string
    {
        if ($workspace->owner_id === $this->id) {
            return 'owner';
        }

        $membership = $this->workspaces()->where('workspace_id', $workspace->id)->first();
        return $membership ? $membership->pivot->role : null;
    }

    public function isOwnerOf(Workspace $workspace): bool
    {
        return $workspace->owner_id === $this->id;
    }

    public function isAdminOf(Workspace $workspace): bool
    {
        return $this->isOwnerOf($workspace) || $this->getRoleInWorkspace($workspace) === 'admin';
    }

    public function canAccessLogs(Workspace $workspace): bool
    {
        return $this->isOwnerOf($workspace) || $this->getRoleInWorkspace($workspace) === 'admin';
    }

    public function canManageUsers(Workspace $workspace): bool
    {
        return $this->isOwnerOf($workspace) || $this->getRoleInWorkspace($workspace) === 'admin';
    }

    public function canCreateAdmin(Workspace $workspace): bool
    {
        return $this->isOwnerOf($workspace);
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
