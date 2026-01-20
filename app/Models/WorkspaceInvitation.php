<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class WorkspaceInvitation extends Model
{
    protected $fillable = [
        'workspace_id',
        'user_id',
        'invited_by',
        'role',
        'status',
    ];

    public function workspace(): BelongsTo
    {
        return $this->belongsTo(Workspace::class);
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function inviter(): BelongsTo
    {
        return $this->belongsTo(User::class, 'invited_by');
    }

    public function isPending(): bool
    {
        return $this->status === 'pending';
    }

    public function accept(): void
    {
        $this->update(['status' => 'accepted']);
        
        // Add user to workspace
        $this->workspace->members()->attach($this->user_id, [
            'role' => $this->role,
            'active' => true,
        ]);
    }

    public function decline(): void
    {
        $this->update(['status' => 'declined']);
    }
}
