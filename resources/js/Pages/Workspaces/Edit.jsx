import { Head, Link, useForm, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';
import DangerButton from '@/Components/DangerButton';
import { useState } from 'react';

export default function WorkspaceEdit({ workspace }) {
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

    const { data, setData, put, processing, errors } = useForm({
        nome: workspace.nome || '',
        descricao: workspace.descricao || '',
        active: workspace.active,
    });

    const submit = (e) => {
        e.preventDefault();
        put(route('workspaces.update', workspace.id));
    };

    const handleDelete = () => {
        router.delete(route('workspaces.destroy', workspace.id));
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Editar Espaço de Trabalho
                </h2>
            }
        >
            <Head title="Editar Espaço" />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            <form onSubmit={submit} className="space-y-6">
                                <div>
                                    <InputLabel htmlFor="nome" value="Nome do Espaço" />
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
                                    <InputLabel htmlFor="descricao" value="Descrição" />
                                    <textarea
                                        id="descricao"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-300 dark:focus:border-indigo-600 dark:focus:ring-indigo-600"
                                        rows="3"
                                        value={data.descricao}
                                        onChange={(e) => setData('descricao', e.target.value)}
                                    />
                                    <InputError message={errors.descricao} className="mt-2" />
                                </div>

                                <div className="flex items-center">
                                    <input
                                        id="active"
                                        type="checkbox"
                                        checked={data.active}
                                        onChange={(e) => setData('active', e.target.checked)}
                                        className="h-4 w-4 text-indigo-600 focus:ring-indigo-500 border-gray-300 rounded"
                                    />
                                    <label htmlFor="active" className="ml-2 block text-sm text-gray-900 dark:text-gray-100">
                                        Espaço ativo
                                    </label>
                                </div>

                                <div className="flex items-center justify-end gap-4">
                                    <Link
                                        href={route('workspaces.index')}
                                        className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                                    >
                                        Cancelar
                                    </Link>
                                    <PrimaryButton disabled={processing}>
                                        Salvar
                                    </PrimaryButton>
                                </div>
                            </form>
                        </div>
                    </div>

                    {/* Delete Workspace Section */}
                    <div className="mt-6 bg-white dark:bg-gray-800 overflow-hidden shadow-sm sm:rounded-lg">
                        <div className="p-6">
                            <h3 className="text-lg font-medium text-red-600 dark:text-red-400">
                                Zona de Perigo
                            </h3>
                            <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                Ao excluir este espaço de trabalho, todos os dados relacionados
                                (itens, categorias, marcas, logs) serão permanentemente removidos.
                            </p>

                            {!showDeleteConfirm ? (
                                <button
                                    type="button"
                                    onClick={() => setShowDeleteConfirm(true)}
                                    className="mt-4 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition"
                                >
                                    Excluir Espaço
                                </button>
                            ) : (
                                <div className="mt-4 p-4 border border-red-300 dark:border-red-700 rounded-lg bg-red-50 dark:bg-red-900/20">
                                    <p className="text-red-800 dark:text-red-200 font-medium">
                                        Tem certeza que deseja excluir este espaço?
                                    </p>
                                    <p className="mt-1 text-sm text-red-600 dark:text-red-400">
                                        Esta ação não pode ser desfeita.
                                    </p>
                                    <div className="mt-4 flex gap-3">
                                        <DangerButton onClick={handleDelete}>
                                            Sim, Excluir
                                        </DangerButton>
                                        <button
                                            type="button"
                                            onClick={() => setShowDeleteConfirm(false)}
                                            className="px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                        >
                                            Cancelar
                                        </button>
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
