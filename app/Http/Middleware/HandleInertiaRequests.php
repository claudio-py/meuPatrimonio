<?php

namespace App\Http\Middleware;

use App\Models\Workspace;
use App\Models\WorkspaceInvitation;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();
        $workspace = null;
        $pendingInvitationsCount = 0;

        if ($user) {
            // Get workspace from session or user's first workspace
            $workspaceId = session('current_workspace_id');
            if ($workspaceId) {
                $workspace = Workspace::find($workspaceId);
                // Verify user has access
                if ($workspace && !$workspace->hasMember($user)) {
                    $workspace = null;
                }
            }
            
            if (!$workspace) {
                $workspace = $user->allWorkspaces()->first();
                if ($workspace) {
                    session(['current_workspace_id' => $workspace->id]);
                }
            }

            // Get pending invitations count
            $pendingInvitationsCount = WorkspaceInvitation::where('user_id', $user->id)
                ->where('status', 'pending')
                ->count();
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user,
                'is_master_admin' => $user ? $user->is_master_admin : false,
            ],
            'workspace' => $workspace ? [
                'id' => $workspace->id,
                'nome' => $workspace->nome,
                'slug' => $workspace->slug,
                'is_owner' => $user && $workspace->owner_id === $user->id,
                'role' => $user ? $user->getRoleInWorkspace($workspace) : null,
                'can_manage_users' => $user && $user->canManageUsers($workspace),
                'can_access_logs' => $user && $user->canAccessLogs($workspace),
            ] : null,
            'workspaces' => $user ? $user->allWorkspaces()->map(function ($ws) use ($user) {
                return [
                    'id' => $ws->id,
                    'nome' => $ws->nome,
                    'slug' => $ws->slug,
                    'role' => $user->getRoleInWorkspace($ws),
                ];
            }) : [],
            'pendingInvitationsCount' => $pendingInvitationsCount,
            'flash' => [
                'success' => fn () => $request->session()->get('success'),
                'error' => fn () => $request->session()->get('error'),
            ],
        ];
    }
}
