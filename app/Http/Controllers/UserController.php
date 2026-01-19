<?php

namespace App\Http\Controllers;

use App\Models\Log;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class UserController extends Controller
{
    public function index()
    {
        $users = User::orderBy('nome')->paginate(15);

        return Inertia::render('Users/Index', [
            'users' => $users,
        ]);
    }

    public function create()
    {
        $currentUser = auth()->user();
        
        // Super admin can create any role, admin can only create gestor
        $availableRoles = $currentUser->isSuperAdmin() 
            ? ['admin', 'gestor_de_estoque']
            : ['gestor_de_estoque'];

        return Inertia::render('Users/Create', [
            'availableRoles' => $availableRoles,
        ]);
    }

    public function store(Request $request)
    {
        $currentUser = auth()->user();
        
        // Validate role based on current user permissions
        $allowedRoles = $currentUser->isSuperAdmin() 
            ? ['admin', 'gestor_de_estoque']
            : ['gestor_de_estoque'];

        $validated = $request->validate([
            'nome' => 'required|string|max:255',
            'cpf' => 'required|string|max:14|unique:users',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:8|confirmed',
            'role' => ['required', Rule::in($allowedRoles)],
            'cod_funcionario' => 'nullable|string|max:20',
        ]);

        // Prevent admin from creating admin users
        if (!$currentUser->isSuperAdmin() && $validated['role'] === 'admin') {
            abort(403, 'Você não tem permissão para criar usuários administradores.');
        }

        $user = User::create([
            'nome' => $validated['nome'],
            'cpf' => $validated['cpf'],
            'email' => $validated['email'],
            'password' => Hash::make($validated['password']),
            'role' => $validated['role'],
            'cod_funcionario' => $validated['cod_funcionario'],
            'active' => true,
        ]);

        Log::registrar($currentUser->id, 'create', 'users', $user->toArray());

        return redirect()->route('users.index')->with('success', 'Usuário criado com sucesso!');
    }

    public function edit(User $user)
    {
        $currentUser = auth()->user();

        // Cannot edit super_admin unless you are super_admin
        if ($user->isSuperAdmin() && !$currentUser->isSuperAdmin()) {
            abort(403, 'Você não tem permissão para editar este usuário.');
        }

        // Admin cannot edit other admins
        if ($user->isAdmin() && !$currentUser->isSuperAdmin()) {
            abort(403, 'Você não tem permissão para editar outros administradores.');
        }

        $availableRoles = $currentUser->isSuperAdmin() 
            ? ['admin', 'gestor_de_estoque']
            : ['gestor_de_estoque'];

        return Inertia::render('Users/Edit', [
            'user' => $user,
            'availableRoles' => $availableRoles,
        ]);
    }

    public function update(Request $request, User $user)
    {
        $currentUser = auth()->user();

        // Cannot edit super_admin unless you are super_admin
        if ($user->isSuperAdmin() && !$currentUser->isSuperAdmin()) {
            abort(403, 'Você não tem permissão para editar este usuário.');
        }

        // Admin cannot edit other admins
        if ($user->isAdmin() && !$currentUser->isSuperAdmin()) {
            abort(403, 'Você não tem permissão para editar outros administradores.');
        }

        $allowedRoles = $currentUser->isSuperAdmin() 
            ? ['admin', 'gestor_de_estoque']
            : ['gestor_de_estoque'];

        $rules = [
            'nome' => 'required|string|max:255',
            'cpf' => ['required', 'string', 'max:14', Rule::unique('users')->ignore($user->id)],
            'email' => ['required', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
            'cod_funcionario' => 'nullable|string|max:20',
            'active' => 'required|boolean',
        ];

        // Only allow role change for super_admin, and not for super_admin users
        if (!$user->isSuperAdmin()) {
            $rules['role'] = ['required', Rule::in($allowedRoles)];
        }

        // Password is optional on update
        if ($request->filled('password')) {
            $rules['password'] = 'string|min:8|confirmed';
        }

        $validated = $request->validate($rules);

        $updateData = [
            'nome' => $validated['nome'],
            'cpf' => $validated['cpf'],
            'email' => $validated['email'],
            'cod_funcionario' => $validated['cod_funcionario'],
            'active' => $validated['active'],
        ];

        // Only update role if not super_admin
        if (!$user->isSuperAdmin() && isset($validated['role'])) {
            $updateData['role'] = $validated['role'];
        }

        if (isset($validated['password'])) {
            $updateData['password'] = Hash::make($validated['password']);
        }

        $user->update($updateData);

        Log::registrar($currentUser->id, 'update', 'users', $user->toArray());

        return redirect()->route('users.index')->with('success', 'Usuário atualizado com sucesso!');
    }

    public function toggleStatus(User $user)
    {
        $currentUser = auth()->user();

        // Cannot deactivate super_admin
        if ($user->isSuperAdmin()) {
            abort(403, 'Não é possível desativar o super administrador.');
        }

        // Admin cannot deactivate other admins
        if ($user->isAdmin() && !$currentUser->isSuperAdmin()) {
            abort(403, 'Você não tem permissão para desativar outros administradores.');
        }

        $user->update(['active' => !$user->active]);

        $action = $user->active ? 'activate' : 'deactivate';
        Log::registrar($currentUser->id, $action, 'users', $user->toArray());

        return redirect()->route('users.index')->with('success', 
            $user->active ? 'Usuário ativado com sucesso!' : 'Usuário desativado com sucesso!'
        );
    }
}
