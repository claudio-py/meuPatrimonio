import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState } from 'react';

export default function Create({ availableRoles }) {
    const { workspace } = usePage().props;
    const [inviteMethod, setInviteMethod] = useState('new'); // 'new' or 'existing'

    const { data, setData, post, processing, errors } = useForm({
        invite_method: 'new',
        nome: '',
        email: '',
        password: '',
        password_confirmation: '',
        role: availableRoles[0] || 'gestor_de_estoque',
    });

    const getRoleName = (role) => {
        const roles = {
            admin: 'Administrador',
            gestor_de_estoque: 'Gestor de Estoque',
        };
        return roles[role] || role;
    };

    const handleMethodChange = (method) => {
        setInviteMethod(method);
        setData('invite_method', method);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('users.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Adicionar Membro
                </h2>
            }
        >
            <Head title="Adicionar Membro" />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                        <div className="p-6">
                            {/* Method Selection */}
                            <div className="mb-6">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                    Como adicionar membro?
                                </label>
                                <div className="flex gap-4">
                                    <button
                                        type="button"
                                        onClick={() => handleMethodChange('new')}
                                        className={`flex-1 p-4 rounded-lg border-2 text-left transition ${
                                            inviteMethod === 'new'
                                                ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                                                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                                        }`}
                                    >
                                        <span className="font-medium text-gray-900 dark:text-gray-100">Criar novo usuário</span>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                            Cadastrar uma nova pessoa no sistema
                                        </p>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleMethodChange('existing')}
                                        className={`flex-1 p-4 rounded-lg border-2 text-left transition ${
                                            inviteMethod === 'existing'
                                                ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                                                : 'border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500'
                                        }`}
                                    >
                                        <span className="font-medium text-gray-900 dark:text-gray-100">Convidar existente</span>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                                            Adicionar usuário já cadastrado pelo email
                                        </p>
                                    </button>
                                </div>
                            </div>

                            <form onSubmit={submit} className="space-y-6">
                                {inviteMethod === 'new' ? (
                                    <>
                                        <div>
                                            <InputLabel htmlFor="nome" value="Nome" />
                                            <TextInput
                                                id="nome"
                                                type="text"
                                                className="mt-1 block w-full"
                                                value={data.nome}
                                                onChange={(e) => setData('nome', e.target.value)}
                                                required
                                            />
                                            <InputError message={errors.nome} className="mt-2" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="email" value="Email" />
                                            <TextInput
                                                id="email"
                                                type="email"
                                                className="mt-1 block w-full"
                                                value={data.email}
                                                onChange={(e) => setData('email', e.target.value)}
                                                required
                                            />
                                            <InputError message={errors.email} className="mt-2" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="password" value="Senha" />
                                            <TextInput
                                                id="password"
                                                type="password"
                                                className="mt-1 block w-full"
                                                value={data.password}
                                                onChange={(e) => setData('password', e.target.value)}
                                                required
                                            />
                                            <InputError message={errors.password} className="mt-2" />
                                        </div>

                                        <div>
                                            <InputLabel htmlFor="password_confirmation" value="Confirmar Senha" />
                                            <TextInput
                                                id="password_confirmation"
                                                type="password"
                                                className="mt-1 block w-full"
                                                value={data.password_confirmation}
                                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                                required
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <div>
                                        <InputLabel htmlFor="email" value="Email do usuário existente" />
                                        <TextInput
                                            id="email"
                                            type="email"
                                            className="mt-1 block w-full"
                                            value={data.email}
                                            onChange={(e) => setData('email', e.target.value)}
                                            placeholder="usuario@email.com"
                                            required
                                        />
                                        <InputError message={errors.email} className="mt-2" />
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                            O usuário será adicionado ao espaço "{workspace.nome}"
                                        </p>
                                    </div>
                                )}

                                <div>
                                    <InputLabel htmlFor="role" value="Cargo no espaço" />
                                    <select
                                        id="role"
                                        className="mt-1 block w-full border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                        value={data.role}
                                        onChange={(e) => setData('role', e.target.value)}
                                        required
                                    >
                                        {availableRoles.map((role) => (
                                            <option key={role} value={role}>
                                                {getRoleName(role)}
                                            </option>
                                        ))}
                                    </select>
                                    <InputError message={errors.role} className="mt-2" />
                                </div>

                                <div className="flex items-center justify-end gap-4">
                                    <Link
                                        href={route('users.index')}
                                        className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                                    >
                                        Cancelar
                                    </Link>
                                    <PrimaryButton disabled={processing}>
                                        {inviteMethod === 'new' ? 'Criar e Adicionar' : 'Adicionar ao Espaço'}
                                    </PrimaryButton>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
