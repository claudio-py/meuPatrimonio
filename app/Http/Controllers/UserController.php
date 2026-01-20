<?php

namespace App\Http\Controllers;

use App\Models\Log;
use App\Models\User;
use App\Models\WorkspaceInvitation;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index(Request $request)
    {
        $workspace = $request->attributes->get('workspace');

        // Get workspace members: owner + team members
        $owner = $workspace->owner;
        $members = $workspace->members()->get();

        // Combine owner and members
        $allMembers = collect([$owner])->merge($members)->map(function ($user) use ($workspace) {
            $role = $user->id === $workspace->owner_id ? 'owner' : $user->pivot->role ?? 'gestor_de_estoque';
            $isActive = $user->id === $workspace->owner_id ? $user->active : ($user->pivot->active ?? true);
            
            return [
                'id' => $user->id,
                'nome' => $user->nome,
                'email' => $user->email,
                'role' => $role,
                'active' => $isActive,
            ];
        });

        // Get pending invitations for this workspace
        $pendingInvites = WorkspaceInvitation::with('user')
            ->where('workspace_id', $workspace->id)
            ->where('status', 'pending')
            ->get()
            ->map(function ($invite) {
                return [
                    'id' => $invite->id,
                    'user_id' => $invite->user_id,
                    'nome' => $invite->user->nome,
                    'email' => $invite->user->email,
                    'role' => $invite->role,
                    'created_at' => $invite->created_at->diffForHumans(),
                ];
            });

        return Inertia::render('Users/Index', [
            'members' => $allMembers,
            'pendingInvites' => $pendingInvites,
        ]);
    }

    public function create(Request $request)
    {
        $workspace = $request->attributes->get('workspace');
        $currentUser = auth()->user();
        
        // Owner can invite admin and gestor, admin can only invite gestor
        $availableRoles = $currentUser->isOwnerOf($workspace)
            ? ['admin', 'gestor_de_estoque']
            : ['gestor_de_estoque'];

        return Inertia::render('Users/Create', [
            'availableRoles' => $availableRoles,
        ]);
    }

    public function edit(Request $request, User $user)
    {
        $workspace = $request->attributes->get('workspace');
        $currentUser = auth()->user();

        // Cannot edit owner unless you are owner
        if ($user->id === $workspace->owner_id && $currentUser->id !== $workspace->owner_id) {
            abort(403, 'Você não tem permissão para editar o proprietário.');
        }

        // Get user's role in this workspace
        $membership = $workspace->members()->where('user_id', $user->id)->first();
        $userRole = $user->id === $workspace->owner_id ? 'owner' : ($membership ? $membership->pivot->role : null);

        // Admin cannot edit other admins
        if ($userRole === 'admin' && !$currentUser->isOwnerOf($workspace)) {
            abort(403, 'Você não tem permissão para editar outros administradores.');
        }

        $availableRoles = $currentUser->isOwnerOf($workspace)
            ? ['admin', 'gestor_de_estoque']
            : ['gestor_de_estoque'];

        return Inertia::render('Users/Edit', [
            'member' => [
                'id' => $user->id,
                'nome' => $user->nome,
                'email' => $user->email,
                'role' => $userRole,
                'active' => $membership ? $membership->pivot->active : true,
            ],
            'availableRoles' => $availableRoles,
        ]);
    }

    public function update(Request $request, User $user)
    {
        $workspace = $request->attributes->get('workspace');
        $currentUser = auth()->user();

        $isOwner = $user->id === $workspace->owner_id;

        // Cannot edit owner
        if ($isOwner) {
            abort(403, 'Não é possível editar o proprietário do espaço.');
        }

        $membership = $workspace->members()->where('user_id', $user->id)->first();
        
        if (!$membership) {
            abort(404);
        }

        $userRole = $membership->pivot->role;

        // Admin cannot edit other admins
        if ($userRole === 'admin' && !$currentUser->isOwnerOf($workspace)) {
            abort(403, 'Você não tem permissão para editar outros administradores.');
        }

        $allowedRoles = $currentUser->isOwnerOf($workspace)
            ? ['admin', 'gestor_de_estoque']
            : ['gestor_de_estoque'];

        $validated = $request->validate([
            'role' => ['required', Rule::in($allowedRoles)],
            'active' => 'required|boolean',
        ]);

        $workspace->members()->updateExistingPivot($user->id, [
            'role' => $validated['role'],
            'active' => $validated['active'],
        ]);

        Log::registrar($currentUser->id, 'update', 'workspace_users', [
            'user_id' => $user->id,
            'role' => $validated['role'],
            'active' => $validated['active'],
        ], $workspace->id);

        return redirect()->route('users.index')->with('success', 'Membro atualizado com sucesso!');
    }

    public function destroy(Request $request, User $user)
    {
        $workspace = $request->attributes->get('workspace');
        $currentUser = auth()->user();

        // Only owner can remove members
        if (!$currentUser->isOwnerOf($workspace)) {
            abort(403, 'Apenas o proprietário pode remover membros.');
        }

        // Cannot remove owner
        if ($user->id === $workspace->owner_id) {
            abort(403, 'Não é possível remover o proprietário do espaço.');
        }

        $workspace->members()->detach($user->id);

        Log::registrar($currentUser->id, 'remove', 'workspace_users', [
            'user_id' => $user->id,
            'user_email' => $user->email,
        ], $workspace->id);

        return redirect()->route('users.index')->with('success', 'Membro removido do espaço!');
    }

    public function toggleStatus(Request $request, User $user)
    {
        $workspace = $request->attributes->get('workspace');
        $currentUser = auth()->user();

        // Cannot deactivate owner
        if ($user->id === $workspace->owner_id) {
            abort(403, 'Não é possível desativar o proprietário.');
        }

        $membership = $workspace->members()->where('user_id', $user->id)->first();
        
        if (!$membership) {
            abort(404);
        }

        $userRole = $membership->pivot->role;

        // Admin cannot deactivate other admins
        if ($userRole === 'admin' && !$currentUser->isOwnerOf($workspace)) {
            abort(403, 'Você não tem permissão para desativar outros administradores.');
        }

        $newStatus = !$membership->pivot->active;
        $workspace->members()->updateExistingPivot($user->id, ['active' => $newStatus]);

        $action = $newStatus ? 'activate' : 'deactivate';
        Log::registrar($currentUser->id, $action, 'workspace_users', $user->toArray(), $workspace->id);

        return redirect()->route('users.index')->with('success', 
            $newStatus ? 'Usuário ativado com sucesso!' : 'Usuário desativado com sucesso!'
        );
    }

    /**
     * Cancel a pending invitation
     */
    public function cancelInvite(Request $request, WorkspaceInvitation $invitation)
    {
        $workspace = $request->attributes->get('workspace');
        $currentUser = auth()->user();

        if ($invitation->workspace_id !== $workspace->id) {
            abort(404);
        }

        // Only owner or the inviter can cancel
        if (!$currentUser->isOwnerOf($workspace) && $invitation->invited_by !== $currentUser->id) {
            abort(403, 'Você não tem permissão para cancelar este convite.');
        }

        $invitation->delete();

        return redirect()->route('users.index')->with('success', 'Convite cancelado.');
    }
}
