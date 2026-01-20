import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputLabel from '@/Components/InputLabel';
import TextInput from '@/Components/TextInput';
import InputError from '@/Components/InputError';
import PrimaryButton from '@/Components/PrimaryButton';

export default function WorkspaceCreate() {
    const { data, setData, post, processing, errors } = useForm({
        nome: '',
        descricao: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('workspaces.store'));
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Novo Espaço de Trabalho
                </h2>
            }
        >
            <Head title="Novo Espaço de Trabalho" />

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
                                        autoFocus
                                    />
                                    <InputError message={errors.nome} className="mt-2" />
                                </div>

                                <div>
                                    <InputLabel htmlFor="descricao" value="Descrição (opcional)" />
                                    <textarea
                                        id="descricao"
                                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-300 dark:focus:border-indigo-600 dark:focus:ring-indigo-600"
                                        rows="3"
                                        value={data.descricao}
                                        onChange={(e) => setData('descricao', e.target.value)}
                                    />
                                    <InputError message={errors.descricao} className="mt-2" />
                                </div>

                                <div className="flex items-center justify-end gap-4">
                                    <Link
                                        href={route('workspaces.index')}
                                        className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-100"
                                    >
                                        Cancelar
                                    </Link>
                                    <PrimaryButton disabled={processing}>
                                        Criar Espaço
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
