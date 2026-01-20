import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router, usePage } from '@inertiajs/react';

export default function Index({ members }) {
    const { workspace } = usePage().props;

    const getRoleName = (role) => {
        const roles = {
            owner: 'Proprietário',
            admin: 'Administrador',
            gestor_de_estoque: 'Gestor de Estoque',
        };
        return roles[role] || role;
    };

    const getRoleColor = (role) => {
        const colors = {
            owner: 'bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200',
            admin: 'bg-blue-100 dark:bg-blue-900 text-blue-800 dark:text-blue-200',
            gestor_de_estoque: 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200',
        };
        return colors[role] || 'bg-gray-100 dark:bg-gray-700 text-gray-800 dark:text-gray-200';
    };

    const canEditMember = (member) => {
        // Owner can edit anyone except themselves
        if (workspace.role === 'owner') return member.role !== 'owner';
        // Admin can only edit gestores
        if (workspace.role === 'admin') {
            return member.role === 'gestor_de_estoque';
        }
        return false;
    };

    const canToggleStatus = (member) => {
        // Cannot toggle owner
        if (member.role === 'owner') return false;
        // Owner can toggle anyone
        if (workspace.role === 'owner') return true;
        // Admin can only toggle gestores
        return workspace.role === 'admin' && member.role === 'gestor_de_estoque';
    };

    const handleToggleStatus = (member) => {
        if (confirm(`Deseja ${member.active ? 'desativar' : 'ativar'} o usuário ${member.nome}?`)) {
            router.post(route('users.toggle-status', member.id));
        }
    };

    const handleRemoveMember = (member) => {
        if (confirm(`Deseja remover ${member.nome} deste espaço de trabalho?`)) {
            router.delete(route('users.destroy', member.id));
        }
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <div>
                        <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                            Membros do Espaço
                        </h2>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {workspace.nome}
                        </p>
                    </div>
                    {(workspace.role === 'owner' || workspace.role === 'admin') && (
                        <Link
                            href={route('users.create')}
                            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-4 rounded"
                        >
                            Adicionar Membro
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Membros" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                        <div className="p-6">
                            {members.length === 0 ? (
                                <p className="text-gray-500 dark:text-gray-400">Nenhum membro neste espaço.</p>
                            ) : (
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
                                            {members.map((member) => (
                                                <tr key={member.id}>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-gray-100">
                                                        {member.nome}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                                        {member.email}
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getRoleColor(member.role)}`}>
                                                            {getRoleName(member.role)}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                            member.active 
                                                                ? 'bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200' 
                                                                : 'bg-red-100 dark:bg-red-900 text-red-800 dark:text-red-200'
                                                        }`}>
                                                            {member.active ? 'Ativo' : 'Inativo'}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-2">
                                                        {canEditMember(member) && (
                                                            <Link
                                                                href={route('users.edit', member.id)}
                                                                className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300"
                                                            >
                                                                Editar
                                                            </Link>
                                                        )}
                                                        {canToggleStatus(member) && (
                                                            <button
                                                                onClick={() => handleToggleStatus(member)}
                                                                className={member.active 
                                                                    ? 'text-yellow-600 dark:text-yellow-400 hover:text-yellow-900 dark:hover:text-yellow-300'
                                                                    : 'text-green-600 dark:text-green-400 hover:text-green-900 dark:hover:text-green-300'
                                                                }
                                                            >
                                                                {member.active ? 'Desativar' : 'Ativar'}
                                                            </button>
                                                        )}
                                                        {member.role !== 'owner' && workspace.role === 'owner' && (
                                                            <button
                                                                onClick={() => handleRemoveMember(member)}
                                                                className="text-red-600 dark:text-red-400 hover:text-red-900 dark:hover:text-red-300"
                                                            >
                                                                Remover
                                                            </button>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
