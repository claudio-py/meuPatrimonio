import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import { Head, Link, useForm, usePage } from '@inertiajs/react';

export default function Edit({ member, availableRoles }) {
    const { workspace } = usePage().props;

    const { data, setData, put, processing, errors } = useForm({
        role: member.role,
        active: member.active,
    });

    const getRoleName = (role) => {
        const roles = {
            owner: 'Proprietário',
            admin: 'Administrador',
            gestor_de_estoque: 'Gestor de Estoque',
        };
        return roles[role] || role;
    };

    const submit = (e) => {
        e.preventDefault();
        put(route('users.update', member.id));
    };

    const isOwner = member.role === 'owner';

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Editar Membro: {member.nome}
                </h2>
            }
        >
            <Head title={`Editar Membro: ${member.nome}`} />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                        <div className="p-6">
                            {/* User Info (read-only) */}
                            <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                                    Informações do Usuário
                                </h3>
                                <div className="grid grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <span className="text-gray-500 dark:text-gray-400">Nome:</span>
                                        <p className="text-gray-900 dark:text-gray-100">{member.nome}</p>
                                    </div>
                                    <div>
                                        <span className="text-gray-500 dark:text-gray-400">Email:</span>
                                        <p className="text-gray-900 dark:text-gray-100">{member.email}</p>
                                    </div>
                                </div>
                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-3">
                                    Os dados pessoais são gerenciados pelo próprio usuário em seu perfil.
                                </p>
                            </div>

                            <form onSubmit={submit} className="space-y-6">
                                {!isOwner ? (
                                    <>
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

                                        <div>
                                            <InputLabel htmlFor="active" value="Status no espaço" />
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
                                            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
                                                Usuários inativos não podem acessar este espaço de trabalho.
                                            </p>
                                        </div>
                                    </>
                                ) : (
                                    <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                                        <p className="text-purple-800 dark:text-purple-200 font-medium">
                                            Proprietário do espaço
                                        </p>
                                        <p className="text-sm text-purple-600 dark:text-purple-400 mt-1">
                                            O cargo e status do proprietário não podem ser alterados.
                                        </p>
                                    </div>
                                )}

                                <div className="flex items-center justify-end gap-4">
                                    <Link
                                        href={route('users.index')}
                                        className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                                    >
                                        Cancelar
                                    </Link>
                                    {!isOwner && (
                                        <PrimaryButton disabled={processing}>
                                            Salvar Alterações
                                        </PrimaryButton>
                                    )}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
