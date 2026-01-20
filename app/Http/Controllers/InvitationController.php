<?php

namespace App\Http\Controllers;

use App\Models\Log;
use App\Models\User;
use App\Models\WorkspaceInvitation;
use Illuminate\Http\Request;
use Inertia\Inertia;

class InvitationController extends Controller
{
    /**
     * Search users by email for invitation
     */
    public function searchUsers(Request $request)
    {
        $query = $request->input('q', '');
        $workspace = $request->attributes->get('workspace');
        
        if (strlen($query) < 3) {
            return response()->json([]);
        }

        // Get IDs of users already in workspace
        $existingMemberIds = $workspace->members()->pluck('users.id')->toArray();
        $existingMemberIds[] = $workspace->owner_id;

        // Get IDs of users with pending invitations
        $pendingInviteIds = WorkspaceInvitation::where('workspace_id', $workspace->id)
            ->where('status', 'pending')
            ->pluck('user_id')
            ->toArray();

        $excludeIds = array_merge($existingMemberIds, $pendingInviteIds);

        $users = User::where('email', 'like', "%{$query}%")
            ->whereNotIn('id', $excludeIds)
            ->where('active', true)
            ->limit(10)
            ->get(['id', 'nome', 'email']);

        return response()->json($users);
    }

    /**
     * Send invitation to a user
     */
    public function invite(Request $request)
    {
        $workspace = $request->attributes->get('workspace');
        $currentUser = auth()->user();

        $validated = $request->validate([
            'user_id' => 'required|exists:users,id',
            'role' => 'required|in:admin,gestor_de_estoque',
        ]);

        // Check permissions
        if (!$currentUser->isOwnerOf($workspace) && $validated['role'] === 'admin') {
            abort(403, 'Apenas o proprietário pode convidar administradores.');
        }

        $user = User::findOrFail($validated['user_id']);

        // Check if already a member
        if ($workspace->hasMember($user)) {
            return back()->withErrors(['user_id' => 'Este usuário já é membro deste espaço.']);
        }

        // Check for existing pending invitation
        $existingInvite = WorkspaceInvitation::where('workspace_id', $workspace->id)
            ->where('user_id', $user->id)
            ->where('status', 'pending')
            ->first();

        if ($existingInvite) {
            return back()->withErrors(['user_id' => 'Já existe um convite pendente para este usuário.']);
        }

        // Create invitation
        WorkspaceInvitation::create([
            'workspace_id' => $workspace->id,
            'user_id' => $user->id,
            'invited_by' => $currentUser->id,
            'role' => $validated['role'],
            'status' => 'pending',
        ]);

        Log::registrar($currentUser->id, 'invite', 'workspace_invitations', [
            'user_id' => $user->id,
            'user_email' => $user->email,
            'role' => $validated['role'],
        ], $workspace->id);

        return redirect()->route('users.index')->with('success', 'Convite enviado com sucesso!');
    }

    /**
     * Get pending invitations for current user
     */
    public function pending()
    {
        $user = auth()->user();

        $invitations = WorkspaceInvitation::with(['workspace', 'inviter'])
            ->where('user_id', $user->id)
            ->where('status', 'pending')
            ->orderBy('created_at', 'desc')
            ->get()
            ->map(function ($invite) {
                return [
                    'id' => $invite->id,
                    'workspace_nome' => $invite->workspace->nome,
                    'inviter_nome' => $invite->inviter->nome,
                    'role' => $invite->role,
                    'created_at' => $invite->created_at->diffForHumans(),
                ];
            });

        return Inertia::render('Invitations/Index', [
            'invitations' => $invitations,
        ]);
    }

    /**
     * Accept an invitation
     */
    public function accept(WorkspaceInvitation $invitation)
    {
        $user = auth()->user();

        if ($invitation->user_id !== $user->id) {
            abort(403);
        }

        if (!$invitation->isPending()) {
            return back()->withErrors(['invitation' => 'Este convite já foi processado.']);
        }

        $invitation->accept();

        Log::registrar($user->id, 'accept_invite', 'workspace_invitations', [
            'workspace_id' => $invitation->workspace_id,
            'role' => $invitation->role,
        ], $invitation->workspace_id);

        return redirect()->route('invitations.index')->with('success', 'Convite aceito! Você agora faz parte do espaço.');
    }

    /**
     * Decline an invitation
     */
    public function decline(WorkspaceInvitation $invitation)
    {
        $user = auth()->user();

        if ($invitation->user_id !== $user->id) {
            abort(403);
        }

        if (!$invitation->isPending()) {
            return back()->withErrors(['invitation' => 'Este convite já foi processado.']);
        }

        $invitation->decline();

        return redirect()->route('invitations.index')->with('success', 'Convite recusado.');
    }

    /**
     * Get pending invitations count for API
     */
    public function count()
    {
        $count = WorkspaceInvitation::where('user_id', auth()->id())
            ->where('status', 'pending')
            ->count();

        return response()->json(['count' => $count]);
    }
}
