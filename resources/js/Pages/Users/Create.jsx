import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';
import InputLabel from '@/Components/InputLabel';
import PrimaryButton from '@/Components/PrimaryButton';
import TextInput from '@/Components/TextInput';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { useState, useEffect, useRef } from 'react';

export default function Create({ availableRoles }) {
    const { workspace } = usePage().props;
    const [searchQuery, setSearchQuery] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [selectedUser, setSelectedUser] = useState(null);
    const [showDropdown, setShowDropdown] = useState(false);
    const searchTimeout = useRef(null);
    const dropdownRef = useRef(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        user_id: '',
        role: availableRoles[0] || 'gestor_de_estoque',
    });

    const getRoleName = (role) => {
        const roles = {
            admin: 'Administrador',
            gestor_de_estoque: 'Gestor de Estoque',
        };
        return roles[role] || role;
    };

    // Search users when query changes
    useEffect(() => {
        if (searchQuery.length < 3) {
            setSearchResults([]);
            setShowDropdown(false);
            return;
        }

        // Debounce search
        if (searchTimeout.current) {
            clearTimeout(searchTimeout.current);
        }

        searchTimeout.current = setTimeout(async () => {
            setIsSearching(true);
            try {
                const response = await fetch(route('users.search') + `?q=${encodeURIComponent(searchQuery)}`);
                const users = await response.json();
                setSearchResults(users);
                setShowDropdown(users.length > 0);
            } catch (error) {
                console.error('Search error:', error);
                setSearchResults([]);
            } finally {
                setIsSearching(false);
            }
        }, 300);

        return () => {
            if (searchTimeout.current) {
                clearTimeout(searchTimeout.current);
            }
        };
    }, [searchQuery]);

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setShowDropdown(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const selectUser = (user) => {
        setSelectedUser(user);
        setData('user_id', user.id);
        setSearchQuery(user.email);
        setShowDropdown(false);
    };

    const clearSelection = () => {
        setSelectedUser(null);
        setData('user_id', '');
        setSearchQuery('');
        setSearchResults([]);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('users.invite'), {
            onSuccess: () => {
                reset();
                setSelectedUser(null);
                setSearchQuery('');
            },
        });
    };

    return (
        <AuthenticatedLayout
            header={
                <h2 className="text-xl font-semibold leading-tight text-gray-800 dark:text-gray-200">
                    Convidar Membro
                </h2>
            }
        >
            <Head title="Convidar Membro" />

            <div className="py-12">
                <div className="mx-auto max-w-2xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white dark:bg-gray-800 shadow-sm dark:shadow-gray-700/50 sm:rounded-lg">
                        <div className="p-6">
                            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/30 rounded-lg border border-blue-200 dark:border-blue-800">
                                <p className="text-sm text-blue-700 dark:text-blue-300">
                                    <strong>Nota:</strong> Você só pode convidar usuários que já possuem conta na plataforma. 
                                    O usuário receberá uma notificação e poderá aceitar ou recusar o convite.
                                </p>
                            </div>

                            <form onSubmit={submit} className="space-y-6">
                                {/* User Search */}
                                <div ref={dropdownRef} className="relative">
                                    <InputLabel htmlFor="email" value="Buscar usuário por email" />
                                    
                                    {selectedUser ? (
                                        <div className="mt-1 flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/30 border border-green-300 dark:border-green-700 rounded-md">
                                            <div>
                                                <p className="font-medium text-green-800 dark:text-green-200">
                                                    {selectedUser.nome}
                                                </p>
                                                <p className="text-sm text-green-600 dark:text-green-400">
                                                    {selectedUser.email}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={clearSelection}
                                                className="text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                            </button>
                                        </div>
                                    ) : (
                                        <>
                                            <div className="relative mt-1">
                                                <TextInput
                                                    id="email"
                                                    type="text"
                                                    className="block w-full"
                                                    value={searchQuery}
                                                    onChange={(e) => setSearchQuery(e.target.value)}
                                                    placeholder="Digite pelo menos 3 caracteres..."
                                                    autoComplete="off"
                                                />
                                                {isSearching && (
                                                    <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                                        <svg className="animate-spin h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24">
                                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                        </svg>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Search Results Dropdown */}
                                            {showDropdown && (
                                                <div className="absolute z-10 w-full mt-1 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg max-h-60 overflow-auto">
                                                    {searchResults.map((user) => (
                                                        <button
                                                            key={user.id}
                                                            type="button"
                                                            onClick={() => selectUser(user)}
                                                            className="w-full text-left px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-600 border-b border-gray-100 dark:border-gray-600 last:border-b-0"
                                                        >
                                                            <p className="font-medium text-gray-900 dark:text-gray-100">
                                                                {user.nome}
                                                            </p>
                                                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                                                {user.email}
                                                            </p>
                                                        </button>
                                                    ))}
                                                </div>
                                            )}

                                            {searchQuery.length >= 3 && !isSearching && searchResults.length === 0 && (
                                                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                                    Nenhum usuário encontrado com este email.
                                                </p>
                                            )}
                                        </>
                                    )}
                                    
                                    <InputError message={errors.user_id} className="mt-2" />
                                </div>

                                {/* Role Selection */}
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
                                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                                        {data.role === 'admin' 
                                            ? 'Administradores podem gerenciar outros usuários (exceto admins) e ver logs.'
                                            : 'Gestores podem gerenciar categorias, marcas e itens.'}
                                    </p>
                                </div>

                                {/* Submit */}
                                <div className="flex items-center justify-end gap-4">
                                    <Link
                                        href={route('users.index')}
                                        className="text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200"
                                    >
                                        Cancelar
                                    </Link>
                                    <PrimaryButton disabled={processing || !selectedUser}>
                                        Enviar Convite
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
