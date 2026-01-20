<?php

namespace App\Http\Controllers;

use App\Models\Log;
use App\Models\Workspace;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Inertia\Inertia;

class WorkspaceController extends Controller
{
    public function index()
    {
        $user = auth()->user();
        $workspaces = $user->allWorkspaces();

        return Inertia::render('Workspaces/Index', [
            'workspaces' => $workspaces->map(function ($workspace) use ($user) {
                return [
                    'id' => $workspace->id,
                    'nome' => $workspace->nome,
                    'slug' => $workspace->slug,
                    'descricao' => $workspace->descricao,
                    'active' => $workspace->active,
                    'role' => $user->getRoleInWorkspace($workspace),
                    'is_owner' => $user->isOwnerOf($workspace),
                    'members_count' => $workspace->members()->count() + 1, // +1 for owner
                ];
            }),
        ]);
    }

    public function create()
    {
        return Inertia::render('Workspaces/Create');
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'descricao' => 'nullable|string|max:1000',
        ]);

        $user = auth()->user();

        $workspace = Workspace::create([
            'nome' => $validated['nome'],
            'slug' => Str::slug($validated['nome']) . '-' . Str::random(6),
            'descricao' => $validated['descricao'] ?? null,
            'owner_id' => $user->id,
            'active' => true,
        ]);

        Log::registrar($user->id, 'create', 'workspaces', $workspace->toArray(), $workspace->id);

        session(['current_workspace_id' => $workspace->id]);

        return redirect()->route('dashboard')->with('success', 'Espaço de trabalho criado com sucesso!');
    }

    public function switch(Workspace $workspace)
    {
        $user = auth()->user();

        if (!$workspace->hasMember($user)) {
            abort(403, 'Você não tem acesso a este espaço de trabalho.');
        }

        session(['current_workspace_id' => $workspace->id]);

        return redirect()->route('dashboard')->with('success', 'Espaço de trabalho alterado para ' . $workspace->nome);
    }

    public function edit(Workspace $workspace)
    {
        $user = auth()->user();

        if (!$user->isOwnerOf($workspace)) {
            abort(403, 'Apenas o proprietário pode editar o espaço de trabalho.');
        }

        return Inertia::render('Workspaces/Edit', [
            'workspace' => $workspace,
        ]);
    }

    public function update(Request $request, Workspace $workspace)
    {
        $user = auth()->user();

        if (!$user->isOwnerOf($workspace)) {
            abort(403, 'Apenas o proprietário pode editar o espaço de trabalho.');
        }

        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'descricao' => 'nullable|string|max:1000',
        ]);

        $workspace->update($validated);

        Log::registrar($user->id, 'update', 'workspaces', $workspace->toArray(), $workspace->id);

        return redirect()->route('workspaces.index')->with('success', 'Espaço de trabalho atualizado!');
    }
}
