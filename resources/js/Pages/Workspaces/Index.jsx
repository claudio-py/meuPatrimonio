import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

export default function WorkspaceIndex({ workspaces }) {
    const { post } = useForm();

    const switchWorkspace = (workspace) => {
        post(route('workspaces.switch', workspace.id));
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex justify-between items-center">
                    <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                        Meus Espaços de Trabalho
                    </h2>
                    <Link
                        href={route('workspaces.create')}
                        className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                    >
                        Novo Espaço
                    </Link>
                </div>
            }
        >
            <Head title="Espaços de Trabalho" />

            <div className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {workspaces.map((ws) => (
                            <div
                                key={ws.id}
                                className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg"
                            >
                                <div className="p-6">
                                    <div className="flex items-start justify-between">
                                        <div>
                                            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                                {ws.nome}
                                            </h3>
                                            <span className={`inline-block mt-1 px-2 py-1 text-xs rounded ${
                                                ws.role === 'owner'
                                                    ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                                                    : ws.role === 'admin'
                                                    ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                                                    : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                                            }`}>
                                                {ws.role === 'owner' ? 'Proprietário' :
                                                 ws.role === 'admin' ? 'Administrador' : 'Gestor'}
                                            </span>
                                        </div>
                                        {!ws.active && (
                                            <span className="px-2 py-1 text-xs bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 rounded">
                                                Inativo
                                            </span>
                                        )}
                                    </div>

                                    {ws.descricao && (
                                        <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                            {ws.descricao}
                                        </p>
                                    )}

                                    <div className="mt-4 flex gap-2">
                                        <button
                                            onClick={() => switchWorkspace(ws)}
                                            className="flex-1 px-3 py-2 bg-green-600 text-white text-sm rounded hover:bg-green-700 transition"
                                        >
                                            Entrar
                                        </button>
                                        {ws.role === 'owner' && (
                                            <Link
                                                href={route('workspaces.edit', ws.id)}
                                                className="px-3 py-2 bg-gray-600 text-white text-sm rounded hover:bg-gray-700 transition"
                                            >
                                                Editar
                                            </Link>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {workspaces.length === 0 && (
                        <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                            <div className="p-12 text-center">
                                <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100">
                                    Nenhum espaço de trabalho encontrado
                                </h3>
                                <p className="mt-2 text-gray-600 dark:text-gray-400">
                                    Crie seu primeiro espaço de trabalho para começar.
                                </p>
                                <Link
                                    href={route('workspaces.create')}
                                    className="mt-4 inline-block px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                >
                                    Criar Espaço
                                </Link>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
