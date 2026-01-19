import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

export default function Edit({ user, availableRoles }) {
    const { auth } = usePage().props;
    const currentUser = auth.user;

    const { data, setData, put, processing, errors } = useForm({
        nome: user.nome,
        cpf: user.cpf,
        email: user.email,
        password: '',
        password_confirmation: '',
        role: user.role,
        cod_funcionario: user.cod_funcionario || '',
        active: user.active,
    });

    const getRoleName = (role) => {
        const roles = {
            super_admin: 'Super Admin',
            admin: 'Administrador',
            gestor_de_estoque: 'Gestor de Estoque',
        };
        return roles[role] || role;
    };

    const submit = (e) => {
        e.preventDefault();
        put(route('users.update', user.id));
    };

    const isSuperAdmin = user.role === 'super_admin';

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Editar Usuário: {user.nome}
                </h2>
            }
        >
            <Head title={`Editar Usuário: ${user.nome}`} />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                        <div className="p-6">
                            <form onSubmit={submit} className="space-y-6">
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
                                    <InputLabel htmlFor="cpf" value="CPF" />
                                    <TextInput
                                        id="cpf"
                                        type="text"
                                        className="mt-1 block w-full"
                                        value={data.cpf}
                                        onChange={(e) => setData('cpf', e.target.value)}
                                        placeholder="000.000.000-00"
                                        required
                                    />
                                    <InputError message={errors.cpf} className="mt-2" />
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
                                    <InputLabel htmlFor="password" value="Nova Senha (deixe em branco para manter)" />
                                    <TextInput
                                        id="password"
                                        type="password"
                                        className="mt-1 block w-full"
                                        value={data.password}
                                        onChange={(e) => setData('password', e.target.value)}
                                    />
                                    <InputError message={errors.password} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="password_confirmation" value="Confirmar Nova Senha" />
                                    <TextInput
                                        id="password_confirmation"
                                        type="password"
                                        className="mt-1 block w-full"
                                        value={data.password_confirmation}
                                        onChange={(e) => setData('password_confirmation', e.target.value)}
                                    />
                                </div>

                                {!isSuperAdmin && (
                                    <div>
                                        <InputLabel htmlFor="role" value="Cargo" />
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
                                )}

                                {isSuperAdmin && (
                                    <div>
                                        <InputLabel value="Cargo" />
                                        <p className="mt-1 text-gray-500 dark:text-gray-400">
                                            Super Admin (não pode ser alterado)
                                        </p>
                                    </div>
                                )}

                                <div>
                                    <InputLabel htmlFor="cod_funcionario" value="Código do Funcionário (opcional)" />
                                    <TextInput
                                        id="cod_funcionario"
                                        type="text"
                                        className="mt-1 block w-full"
                                        value={data.cod_funcionario}
                                        onChange={(e) => setData('cod_funcionario', e.target.value)}
                                    />
                                    <InputError message={errors.cod_funcionario} className="mt-2" />
                                </div>

                                {!isSuperAdmin && (
                                    <div>
                                        <InputLabel htmlFor="active" value="Status" />
                                        <select
                                            id="active"
                                            className="mt-1 block w-full border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100 rounded-md shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
                                            value={data.active ? '1' : '0'}
                                            onChange={(e) => setData('active', e.target.value === '1')}
                                            required
                                        >
                                            <option value="1">Ativo</option>
                                            <option value="0">Inativo</option>
                                        </select>
                                        <InputError message={errors.active} className="mt-2" />
                                    </div>
                                )}

                                <div className="flex items-center justify-end gap-4">
                                    <Link
                                        href={route('users.index')}
                                        className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                                    >
                                        Cancelar
                                    </Link>
                                    <PrimaryButton disabled={processing}>
                                        Atualizar Usuário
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
