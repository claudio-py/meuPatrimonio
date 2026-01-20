import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Register() {
    const { data, setData, post, processing, errors, reset } = useForm({
        nome: '',
        email: '',
        password: '',
        password_confirmation: '',
        workspace_nome: '',
    });

    const submit = (e) => {
        e.preventDefault();

        post(route('register'), {
            onFinish: () => reset('password', 'password_confirmation'),
        });
    };

    return (
        <GuestLayout>
            <Head title="Cadastro" />

            <form onSubmit={submit}>
                <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <h3 className="text-sm font-medium text-blue-800 dark:text-blue-200">
                        Criar sua conta e espaço de trabalho
                    </h3>
                    <p className="mt-1 text-xs text-blue-600 dark:text-blue-400">
                        Você será o proprietário do seu espaço e poderá convidar membros.
                    </p>
                </div>

                <div>
                    <InputLabel htmlFor="workspace_nome" value="Nome do seu Espaço de Trabalho" />

                    <TextInput
                        id="workspace_nome"
                        name="workspace_nome"
                        value={data.workspace_nome}
                        className="mt-1 block w-full"
                        placeholder="Ex: Minha Empresa"
                        isFocused={true}
                        onChange={(e) => setData('workspace_nome', e.target.value)}
                        required
                    />

                    <InputError message={errors.workspace_nome} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="nome" value="Seu Nome" />

                    <TextInput
                        id="nome"
                        name="nome"
                        value={data.nome}
                        className="mt-1 block w-full"
                        autoComplete="name"
                        onChange={(e) => setData('nome', e.target.value)}
                        required
                    />

                    <InputError message={errors.nome} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="email" value="Email" />

                    <TextInput
                        id="email"
                        type="email"
                        name="email"
                        value={data.email}
                        className="mt-1 block w-full"
                        autoComplete="username"
                        onChange={(e) => setData('email', e.target.value)}
                        required
                    />

                    <InputError message={errors.email} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel htmlFor="password" value="Senha" />

                    <TextInput
                        id="password"
                        type="password"
                        name="password"
                        value={data.password}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) => setData('password', e.target.value)}
                        required
                    />

                    <InputError message={errors.password} className="mt-2" />
                </div>

                <div className="mt-4">
                    <InputLabel
                        htmlFor="password_confirmation"
                        value="Confirmar Senha"
                    />

                    <TextInput
                        id="password_confirmation"
                        type="password"
                        name="password_confirmation"
                        value={data.password_confirmation}
                        className="mt-1 block w-full"
                        autoComplete="new-password"
                        onChange={(e) =>
                            setData('password_confirmation', e.target.value)
                        }
                        required
                    />

                    <InputError
                        message={errors.password_confirmation}
                        className="mt-2"
                    />
                </div>

                <div className="mt-4 flex items-center justify-end">
                    <Link
                        href={route('login')}
                        className="rounded-md text-sm text-gray-600 dark:text-gray-400 underline hover:text-gray-900 dark:hover:text-gray-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
                    >
                        Já tem cadastro?
                    </Link>

                    <PrimaryButton className="ms-4" disabled={processing}>
                        Criar Conta
                    </PrimaryButton>
                </div>
            </form>
        </GuestLayout>
    );
}
