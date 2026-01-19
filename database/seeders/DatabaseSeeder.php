<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create super admin user (system owner)
        User::create([
            'nome' => 'Super Administrador',
            'cpf' => '000.000.000-00',
            'email' => 'admin@meupatrimonio.com',
            'password' => Hash::make('password'),
            'role' => 'super_admin',
            'active' => true,
        ]);

        // Create admin user
        User::create([
            'nome' => 'Administrador',
            'cpf' => '111.111.111-11',
            'email' => 'administrador@meupatrimonio.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'active' => true,
        ]);

        // Create stock manager user
        User::create([
            'nome' => 'Gestor de Estoque',
            'cpf' => '222.222.222-22',
            'email' => 'gestor@meupatrimonio.com',
            'password' => Hash::make('password'),
            'role' => 'gestor_de_estoque',
            'active' => true,
        ]);
    }
}
