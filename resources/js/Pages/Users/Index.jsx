import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';

export default function Index({ users }) {
    const { auth } = usePage().props;
    const currentUser = auth.user;

    const getRoleName = (role) => {
        const roles = {
            super_admin: 'Super Admin',
            admin: 'Administrador',
            gestor_de_estoque: 'Gestor de Estoque',
        };
        return roles[role] || role;
    };

    const getRoleColor = (role) => {
        const colors = {
            super_admin: 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200',
            admin: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
            gestor_de_estoque: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200',
        };
        return colors[role] || 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    };

    const canEditUser = (user) => {
        // Super admin can edit anyone except themselves (role)
        if (currentUser.role === 'super_admin') return true;
        // Admin can only edit gestores
        if (currentUser.role === 'admin') {
            return user.role === 'gestor_de_estoque';
        }
        return false;
    };

    const canToggleStatus = (user) => {
        // Cannot toggle super_admin
        if (user.role === 'super_admin') return false;
        // Super admin can toggle anyone
        if (currentUser.role === 'super_admin') return true;
        // Admin can only toggle gestores
        return currentUser.role === 'admin' && user.role === 'gestor_de_estoque';
    };

    const handleToggleStatus = (user) => {
        if (confirm(`Deseja ${user.active ? 'desativar' : 'ativar'} o usuário ${user.nome}?`)) {
            router.post(route('users.toggle-status', user.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                        Usuários
                    </h2>
                    <Link
                        href={route('users.create')}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
                    >
                        Novo Usuário
                    </Link>
                </div>
            }
        >
            <Head title="Usuários" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                        <div className="p-6">
                            {users.data.length === 0 ? (
                                <p className="text-gray-500 dark:text-gray-400">Nenhum usuário cadastrado.</p>
                            ) : (
                                <>
                                    <div className="overflow-x-auto">
                                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                                            <thead className="bg-gray-50 dark:bg-gray-700">
                                                <tr>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        Nome
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        Email
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        CPF
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        Cargo
                                                    </th>
                                                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        Status
                                                    </th>
                                                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">
                                                        Ações
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                                                {users.data.map((user) => (
                                                    <tr key={user.id}>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                                                            {user.nome}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                            {user.email}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                            {user.cpf}
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(user.role)}`}>
                                                                {getRoleName(user.role)}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap">
                                                            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                                user.active 
                                                                    ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' 
                                                                    : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                                                            }`}>
                                                                {user.active ? 'Ativo' : 'Inativo'}
                                                            </span>
                                                        </td>
                                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                            {canEditUser(user) && (
                                                                <Link
                                                                    href={route('users.edit', user.id)}
                                                                    className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300"
                                                                >
                                                                    Editar
                                                                </Link>
                                                            )}
                                                            {canToggleStatus(user) && (
                                                                <button
                                                                    onClick={() => handleToggleStatus(user)}
                                                                    className={user.active 
                                                                        ? 'text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300'
                                                                        : 'text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300'
                                                                    }
                                                                >
                                                                    {user.active ? 'Desativar' : 'Ativar'}
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* Pagination */}
                                    <div className="mt-4 flex justify-between items-center">
                                        <span className="text-sm text-gray-700 dark:text-gray-300">
                                            Mostrando {users.from} a {users.to} de {users.total} registros
                                        </span>
                                        <div className="flex gap-2">
                                            {users.links.map((link, index) => (
                                                <Link
                                                    key={index}
                                                    href={link.url || '#'}
                                                    className={`px-3 py-1 rounded ${
                                                        link.active
                                                            ? 'bg-indigo-600 text-white'
                                                            : link.url
                                                            ? 'bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300'
                                                            : 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                                                    }`}
                                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
