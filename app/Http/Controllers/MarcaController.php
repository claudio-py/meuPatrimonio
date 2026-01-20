<?php

namespace App\Http\Controllers;

use App\Models\Marca;
use App\Models\Categoria;
use App\Models\Log;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;
use Inertia\Response;

class MarcaController extends Controller
{
    public function index(Request $request): Response
    {
        $workspace = $request->attributes->get('workspace');
        
        $marcas = Marca::where('workspace_id', $workspace->id)
            ->with(['createdBy:id,nome', 'categorias:id,nome'])
            ->orderBy('nome')
            ->get();

        return Inertia::render('Marcas/Index', [
            'marcas' => $marcas,
        ]);
    }

    public function create(Request $request): Response
    {
        $workspace = $request->attributes->get('workspace');
        
        $categorias = Categoria::where('workspace_id', $workspace->id)
            ->orderBy('nome')
            ->get(['id', 'nome']);

        return Inertia::render('Marcas/Create', [
            'categorias' => $categorias,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $workspace = $request->attributes->get('workspace');
        
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'categorias' => 'nullable|array',
            'categorias.*' => 'exists:categorias,id',
        ]);

        $marca = Marca::create([
            'workspace_id' => $workspace->id,
            'nome' => $validated['nome'],
            'created_by' => Auth::id(),
        ]);

        if (!empty($validated['categorias'])) {
            $marca->categorias()->attach($validated['categorias']);
        }

        Log::registrar(Auth::id(), 'create', 'marcas', [
            'id' => $marca->id,
            'nome' => $marca->nome,
            'categorias' => $validated['categorias'] ?? [],
        ], $workspace->id);

        return redirect()->route('marcas.index')
            ->with('success', 'Marca criada com sucesso!');
    }

    public function edit(Request $request, Marca $marca): Response
    {
        $workspace = $request->attributes->get('workspace');
        
        if ($marca->workspace_id !== $workspace->id) {
            abort(403);
        }

        $marca->load('categorias:id,nome');
        $categorias = Categoria::where('workspace_id', $workspace->id)
            ->orderBy('nome')
            ->get(['id', 'nome']);

        return Inertia::render('Marcas/Edit', [
            'marca' => $marca,
            'categorias' => $categorias,
        ]);
    }

    public function update(Request $request, Marca $marca): RedirectResponse
    {
        $workspace = $request->attributes->get('workspace');
        
        if ($marca->workspace_id !== $workspace->id) {
            abort(403);
        }

        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'categorias' => 'nullable|array',
            'categorias.*' => 'exists:categorias,id',
        ]);

        $oldData = $marca->load('categorias')->toArray();

        $marca->update([
            'nome' => $validated['nome'],
            'updated_by' => Auth::id(),
        ]);

        $marca->categorias()->sync($validated['categorias'] ?? []);

        Log::registrar(Auth::id(), 'update', 'marcas', [
            'id' => $marca->id,
            'old' => $oldData,
            'new' => $marca->fresh()->load('categorias')->toArray(),
        ], $workspace->id);

        return redirect()->route('marcas.index')
            ->with('success', 'Marca atualizada com sucesso!');
    }

    public function destroy(Request $request, Marca $marca): RedirectResponse
    {
        $workspace = $request->attributes->get('workspace');
        
        if ($marca->workspace_id !== $workspace->id) {
            abort(403);
        }

        $marcaData = $marca->load('categorias')->toArray();
        
        $marca->categorias()->detach();
        $marca->delete();

        Log::registrar(Auth::id(), 'delete', 'marcas', $marcaData, $workspace->id);

        return redirect()->route('marcas.index')
            ->with('success', 'Marca excluída com sucesso!');
    }
}
