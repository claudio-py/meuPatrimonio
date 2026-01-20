<?php

namespace App\Http\Controllers;

use App\Models\Log;
use App\Models\User;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminLogController extends Controller
{
    public function index(Request $request): Response
    {
        $workspace = $request->attributes->get('workspace');
        
        $query = Log::where('workspace_id', $workspace->id)
            ->with('user:id,nome')
            ->orderByDesc('action_timestamp');

        if ($request->filled('user_id')) {
            $query->where('user_id', $request->user_id);
        }

        if ($request->filled('action_type')) {
            $query->where('action_type', $request->action_type);
        }

        if ($request->filled('action_table')) {
            $query->where('action_table', $request->action_table);
        }

        $logs = $query->paginate(50);
        
        // Get workspace members for filter
        $owner = $workspace->owner;
        $members = $workspace->members()->get();
        $users = collect([$owner])->merge($members)->unique('id')->map(function ($user) {
            return ['id' => $user->id, 'nome' => $user->nome];
        });

        return Inertia::render('Admin/Logs/Index', [
            'logs' => $logs,
            'users' => $users,
            'filters' => $request->only(['user_id', 'action_type', 'action_table']),
        ]);
    }

    public function show(Request $request, Log $log): Response
    {
        $workspace = $request->attributes->get('workspace');
        
        if ($log->workspace_id !== $workspace->id) {
            abort(403);
        }

        $log->load('user:id,nome');

        return Inertia::render('Admin/Logs/Show', [
            'log' => $log,
        ]);
    }
}
