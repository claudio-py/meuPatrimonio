<?php

namespace App\Http\Controllers;

use App\Models\Categoria;
use App\Models\Log;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class CategoriaController extends Controller
{
    public function index(Request $request): Response
    {
        $workspace = $request->attributes->get('workspace');
        
        $categorias = Categoria::where('workspace_id', $workspace->id)
            ->with('createdBy:id,nome')
            ->orderBy('nome')
            ->get();

        return Inertia::render('Categorias/Index', [
            'categorias' => $categorias,
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('Categorias/Create');
    }

    public function store(Request $request): RedirectResponse
    {
        $workspace = $request->attributes->get('workspace');
        
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
        ]);

        $categoria = Categoria::create([
            'workspace_id' => $workspace->id,
            'nome' => $validated['nome'],
            'created_by' => Auth::id(),
        ]);

        Log::registrar(Auth::id(), 'create', 'categorias', [
            'id' => $categoria->id,
            'nome' => $categoria->nome,
        ], $workspace->id);

        return redirect()->route('categorias.index')
            ->with('success', 'Categoria criada com sucesso!');
    }

    public function edit(Request $request, Categoria $categoria): Response
    {
        $workspace = $request->attributes->get('workspace');
        
        if ($categoria->workspace_id !== $workspace->id) {
            abort(403);
        }

        return Inertia::render('Categorias/Edit', [
            'categoria' => $categoria,
        ]);
    }

    public function update(Request $request, Categoria $categoria): RedirectResponse
    {
        $workspace = $request->attributes->get('workspace');
        
        if ($categoria->workspace_id !== $workspace->id) {
            abort(403);
        }

        $validated = $request->validate([
            'nome' => 'required|string|max:255',
        ]);

        $oldData = $categoria->toArray();

        $categoria->update([
            'nome' => $validated['nome'],
            'updated_by' => Auth::id(),
        ]);

        Log::registrar(Auth::id(), 'update', 'categorias', [
            'id' => $categoria->id,
            'old' => $oldData,
            'new' => $categoria->fresh()->toArray(),
        ], $workspace->id);

        return redirect()->route('categorias.index')
            ->with('success', 'Categoria atualizada com sucesso!');
    }

    public function destroy(Request $request, Categoria $categoria): RedirectResponse
    {
        $workspace = $request->attributes->get('workspace');
        
        if ($categoria->workspace_id !== $workspace->id) {
            abort(403);
        }

        $categoriaData = $categoria->toArray();
        
        $categoria->delete();

        Log::registrar(Auth::id(), 'delete', 'categorias', $categoriaData, $workspace->id);

        return redirect()->route('categorias.index')
            ->with('success', 'Categoria excluída com sucesso!');
    }
}
