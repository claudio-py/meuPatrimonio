<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Workspace;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create demo user (workspace owner)
        $owner = User::create([
            'nome' => 'Demo User',
            'email' => 'demo@meupatrimonio.com',
            'password' => Hash::make('password'),
            'active' => true,
        ]);

        // Create demo workspace
        $workspace = Workspace::create([
            'nome' => 'Empresa Demo',
            'slug' => 'empresa-demo-' . Str::random(6),
            'descricao' => 'Espaço de trabalho de demonstração',
            'owner_id' => $owner->id,
            'active' => true,
        ]);

        // Create an admin for the workspace
        $admin = User::create([
            'nome' => 'Admin User',
            'email' => 'admin@meupatrimonio.com',
            'password' => Hash::make('password'),
            'active' => true,
        ]);

        $workspace->members()->attach($admin->id, [
            'role' => 'admin',
            'active' => true,
        ]);

        // Create a gestor for the workspace
        $gestor = User::create([
            'nome' => 'Gestor User',
            'email' => 'gestor@meupatrimonio.com',
            'password' => Hash::make('password'),
            'active' => true,
        ]);

        $workspace->members()->attach($gestor->id, [
            'role' => 'gestor_de_estoque',
            'active' => true,
        ]);
    }
}
