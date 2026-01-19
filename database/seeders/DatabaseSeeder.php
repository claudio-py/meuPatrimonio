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
        // Create admin user
        User::create([
            'nome' => 'Administrador',
            'cpf' => '000.000.000-00',
            'email' => 'admin@meupatrimonio.com',
            'password' => Hash::make('password'),
            'role' => 'admin_root',
        ]);

        // Create stock manager user
        User::create([
            'nome' => 'Gestor de Estoque',
            'cpf' => '111.111.111-11',
            'email' => 'gestor@meupatrimonio.com',
            'password' => Hash::make('password'),
            'role' => 'gestor_de_estoque',
        ]);
    }
}
