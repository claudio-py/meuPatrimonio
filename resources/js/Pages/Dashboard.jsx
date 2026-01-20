import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Dashboard() {
    const { auth, workspace } = usePage().props;

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Painel
                </h2>
            }
        >
            <Head title="Painel" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    {/* Workspace Info */}
                    {workspace && (
                        <div className="mb-6 overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                            <div className="p-6">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                            {workspace.nome}
                                        </h3>
                                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                                            Você é {workspace.role === 'owner' ? 'Proprietário' : workspace.role === 'admin' ? 'Administrador' : 'Gestor de Estoque'} deste espaço
                                        </p>
                                    </div>
                                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                                        workspace.role === 'owner' 
                                            ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                                            : workspace.role === 'admin'
                                            ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                            : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                    }`}>
                                        {workspace.role === 'owner' ? 'Proprietário' : workspace.role === 'admin' ? 'Admin' : 'Gestor'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                        <div className="p-6 text-gray-900 dark:text-gray-100">
                            <h3 className="text-lg font-medium mb-4">
                                Bem-vindo, {auth.user.nome}!
                            </h3>
                            <p className="text-gray-600 dark:text-gray-400 mb-6">
                                Use o menu acima para gerenciar categorias, marcas e itens do patrimônio.
                            </p>

                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <Link
                                    href={route('categorias.index')}
                                    className="block p-6 bg-blue-50 dark:bg-blue-900/30 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/50 transition border border-blue-200 dark:border-blue-800"
                                >
                                    <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-300">Categorias</h4>
                                    <p className="text-blue-600 dark:text-blue-400 text-sm mt-2">
                                        Gerencie as categorias dos itens
                                    </p>
                                </Link>

                                <Link
                                    href={route('marcas.index')}
                                    className="block p-6 bg-green-50 dark:bg-green-900/30 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/50 transition border border-green-200 dark:border-green-800"
                                >
                                    <h4 className="text-lg font-semibold text-green-800 dark:text-green-300">Marcas</h4>
                                    <p className="text-green-600 dark:text-green-400 text-sm mt-2">
                                        Gerencie as marcas dos produtos
                                    </p>
                                </Link>

                                <Link
                                    href={route('items.index')}
                                    className="block p-6 bg-purple-50 dark:bg-purple-900/30 rounded-lg hover:bg-purple-100 dark:hover:bg-purple-900/50 transition border border-purple-200 dark:border-purple-800"
                                >
                                    <h4 className="text-lg font-semibold text-purple-800 dark:text-purple-300">Itens</h4>
                                    <p className="text-purple-600 dark:text-purple-400 text-sm mt-2">
                                        Gerencie o inventário de itens
                                    </p>
                                </Link>
                            </div>

                            {/* Admin/Owner Section */}
                            {workspace && (workspace.can_manage_users || workspace.can_access_logs) && (
                                <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/30 rounded-lg border border-yellow-200 dark:border-yellow-800">
                                    <h4 className="text-lg font-semibold text-yellow-800 dark:text-yellow-300">Área Administrativa</h4>
                                    <p className="text-yellow-600 dark:text-yellow-400 text-sm mt-2 mb-4">
                                        Você tem acesso às funções administrativas do espaço.
                                    </p>
                                    <div className="flex gap-4">
                                        {workspace.can_manage_users && (
                                            <Link
                                                href={route('users.index')}
                                                className="inline-block bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded"
                                            >
                                                Gerenciar Usuários
                                            </Link>
                                        )}
                                        {workspace.can_access_logs && (
                                            <Link
                                                href={route('admin.logs.index')}
                                                className="inline-block bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 px-4 rounded"
                                            >
                                                Ver Logs do Sistema
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
