<?php

namespace App\Http\Controllers;

use App\Models\Item;
use App\Models\Marca;
use App\Models\Categoria;
use App\Models\Log;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class ItemController extends Controller
{
    public function index(Request $request): Response
    {
        $workspace = $request->attributes->get('workspace');
        
        $items = Item::where('workspace_id', $workspace->id)
            ->with(['createdBy:id,nome', 'marca:id,nome', 'categorias:id,nome'])
            ->orderBy('nome')
            ->get();

        return Inertia::render('Items/Index', [
            'items' => $items,
        ]);
    }

    public function create(Request $request): Response
    {
        $workspace = $request->attributes->get('workspace');
        
        $marcas = Marca::where('workspace_id', $workspace->id)->orderBy('nome')->get(['id', 'nome']);
        $categorias = Categoria::where('workspace_id', $workspace->id)->orderBy('nome')->get(['id', 'nome']);

        return Inertia::render('Items/Create', [
            'marcas' => $marcas,
            'categorias' => $categorias,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $workspace = $request->attributes->get('workspace');
        
        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'descricao' => 'nullable|string',
            'imagem' => 'nullable|image|max:2048',
            'valor' => 'nullable|numeric|min:0',
            'estoque' => 'required|integer|min:0',
            'marca_id' => 'nullable|exists:marcas,id',
            'categorias' => 'nullable|array',
            'categorias.*' => 'exists:categorias,id',
        ]);

        $imagePath = null;
        if ($request->hasFile('imagem')) {
            $imagePath = $request->file('imagem')->store('items', 'public');
        }

        $item = Item::create([
            'workspace_id' => $workspace->id,
            'nome' => $validated['nome'],
            'descricao' => $validated['descricao'] ?? null,
            'imagem' => $imagePath,
            'valor' => $validated['valor'] ?? null,
            'estoque' => $validated['estoque'],
            'marca_id' => $validated['marca_id'] ?? null,
            'created_by' => Auth::id(),
        ]);

        if (!empty($validated['categorias'])) {
            $item->categorias()->attach($validated['categorias']);
        }

        Log::registrar(Auth::id(), 'create', 'items', [
            'id' => $item->id,
            'nome' => $item->nome,
        ], $workspace->id);

        return redirect()->route('items.index')
            ->with('success', 'Item criado com sucesso!');
    }

    public function show(Request $request, Item $item): Response
    {
        $workspace = $request->attributes->get('workspace');
        
        if ($item->workspace_id !== $workspace->id) {
            abort(403);
        }

        $item->load(['createdBy:id,nome', 'updatedBy:id,nome', 'marca:id,nome', 'categorias:id,nome']);

        return Inertia::render('Items/Show', [
            'item' => $item,
        ]);
    }

    public function edit(Request $request, Item $item): Response
    {
        $workspace = $request->attributes->get('workspace');
        
        if ($item->workspace_id !== $workspace->id) {
            abort(403);
        }

        $item->load('categorias:id,nome');
        $marcas = Marca::where('workspace_id', $workspace->id)->orderBy('nome')->get(['id', 'nome']);
        $categorias = Categoria::where('workspace_id', $workspace->id)->orderBy('nome')->get(['id', 'nome']);

        return Inertia::render('Items/Edit', [
            'item' => $item,
            'marcas' => $marcas,
            'categorias' => $categorias,
        ]);
    }

    public function update(Request $request, Item $item): RedirectResponse
    {
        $workspace = $request->attributes->get('workspace');
        
        if ($item->workspace_id !== $workspace->id) {
            abort(403);
        }

        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'descricao' => 'nullable|string',
            'imagem' => 'nullable|image|max:2048',
            'valor' => 'nullable|numeric|min:0',
            'estoque' => 'required|integer|min:0',
            'marca_id' => 'nullable|exists:marcas,id',
            'categorias' => 'nullable|array',
            'categorias.*' => 'exists:categorias,id',
        ]);

        $oldData = $item->load('categorias')->toArray();

        $imagePath = $item->imagem;
        if ($request->hasFile('imagem')) {
            if ($item->imagem) {
                Storage::disk('public')->delete($item->imagem);
            }
            $imagePath = $request->file('imagem')->store('items', 'public');
        }

        $item->update([
            'nome' => $validated['nome'],
            'descricao' => $validated['descricao'] ?? null,
            'imagem' => $imagePath,
            'valor' => $validated['valor'] ?? null,
            'estoque' => $validated['estoque'],
            'marca_id' => $validated['marca_id'] ?? null,
            'updated_by' => Auth::id(),
        ]);

        $item->categorias()->sync($validated['categorias'] ?? []);

        Log::registrar(Auth::id(), 'update', 'items', [
            'id' => $item->id,
            'old' => $oldData,
            'new' => $item->fresh()->load('categorias')->toArray(),
        ], $workspace->id);

        return redirect()->route('items.index')
            ->with('success', 'Item atualizado com sucesso!');
    }

    public function destroy(Request $request, Item $item): RedirectResponse
    {
        $workspace = $request->attributes->get('workspace');
        
        if ($item->workspace_id !== $workspace->id) {
            abort(403);
        }

        $itemData = $item->toArray();

        if ($item->imagem) {
            Storage::disk('public')->delete($item->imagem);
        }
        
        $item->categorias()->detach();
        $item->delete();

        Log::registrar(Auth::id(), 'delete', 'items', $itemData, $workspace->id);

        return redirect()->route('items.index')
            ->with('success', 'Item excluído com sucesso!');
    }
}
