<?php

namespace App\Http\Middleware;

use App\Models\Workspace;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class WorkspaceMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (!$user) {
            return redirect()->route('login');
        }

        // Get workspace from route parameter or session
        $workspaceSlug = $request->route('workspace');
        
        if ($workspaceSlug) {
            $workspace = Workspace::where('slug', $workspaceSlug)->where('active', true)->first();
        } else {
            // Try to get from session
            $workspaceId = session('current_workspace_id');
            $workspace = $workspaceId ? Workspace::find($workspaceId) : null;
        }

        // If no workspace, try to get user's first workspace
        if (!$workspace) {
            $workspaces = $user->allWorkspaces();
            $workspace = $workspaces->first();
        }

        // If still no workspace, redirect to create one
        if (!$workspace) {
            if ($request->routeIs('workspaces.*')) {
                return $next($request);
            }
            return redirect()->route('workspaces.create');
        }

        // Check if user has access to this workspace
        if (!$workspace->hasMember($user)) {
            abort(403, 'Você não tem acesso a este espaço de trabalho.');
        }

        // Store current workspace in session and request
        session(['current_workspace_id' => $workspace->id]);
        $request->attributes->set('workspace', $workspace);

        // Share workspace with all views
        view()->share('currentWorkspace', $workspace);

        return $next($request);
    }
}
