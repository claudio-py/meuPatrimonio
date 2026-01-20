import Dropdown from '@/Components/Dropdown';
import NavLink from '@/Components/NavLink';
import ResponsiveNavLink from '@/Components/ResponsiveNavLink';
import ThemeToggle from '@/Components/ThemeToggle';
import { Link, usePage, router } from '@inertiajs/react';
import { useState } from 'react';

export default function AuthenticatedLayout({ header, children }) {
    const { auth, workspace, workspaces, pendingInvitationsCount, flash } = usePage().props;
    const user = auth.user;

    const [showingNavigationDropdown, setShowingNavigationDropdown] =
        useState(false);

    const switchWorkspace = (ws) => {
        router.post(route('workspaces.switch', ws.id));
    };

    return (
        <div className="min-h-screen bg-gray-100 dark:bg-gray-900 transition-colors">
            {/* Flash Messages */}
            {flash?.success && (
                <div className="fixed top-4 right-4 z-50 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in">
                    {flash.success}
                </div>
            )}
            {flash?.error && (
                <div className="fixed top-4 right-4 z-50 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in">
                    {flash.error}
                </div>
            )}

            <nav className="border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex h-16 justify-between">
                        <div className="flex">
                            <div className="flex shrink-0 items-center">
                                <Link href="/" className="flex items-center">
                                    <svg className="w-8 h-8 text-indigo-600 dark:text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                                    </svg>
                                    <span className="ml-2 text-lg font-bold text-gray-900 dark:text-white hidden sm:block">MeuPatrimônio</span>
                                </Link>
                            </div>

                            {/* Workspace Switcher */}
                            {workspace && (
                                <div className="hidden sm:flex sm:items-center sm:ms-6">
                                    <Dropdown>
                                        <Dropdown.Trigger>
                                            <button
                                                type="button"
                                                className="inline-flex items-center px-3 py-1.5 text-sm font-medium rounded-md bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 hover:bg-indigo-200 dark:hover:bg-indigo-800 transition"
                                            >
                                                <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                                </svg>
                                                {workspace.nome}
                                                <svg className="w-4 h-4 ml-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                </svg>
                                            </button>
                                        </Dropdown.Trigger>
                                        <Dropdown.Content align="left" width="56">
                                            <div className="px-3 py-2 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                Espaços de Trabalho
                                            </div>
                                            {workspaces && workspaces.map((ws) => (
                                                <button
                                                    key={ws.id}
                                                    onClick={() => switchWorkspace(ws)}
                                                    className={`w-full text-left px-3 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                                                        workspace.id === ws.id ? 'bg-gray-100 dark:bg-gray-700 text-indigo-600 dark:text-indigo-400' : 'text-gray-700 dark:text-gray-300'
                                                    }`}
                                                >
                                                    {ws.nome}
                                                </button>
                                            ))}
                                            <div className="border-t border-gray-100 dark:border-gray-600">
                                                <Dropdown.Link href={route('workspaces.index')}>
                                                    Gerenciar Espaços
                                                </Dropdown.Link>
                                            </div>
                                        </Dropdown.Content>
                                    </Dropdown>
                                </div>
                            )}

                            <div className="hidden space-x-8 sm:-my-px sm:ms-6 sm:flex">
                                <NavLink
                                    href={route('dashboard')}
                                    active={route().current('dashboard')}
                                >
                                    Painel
                                </NavLink>
                                <NavLink
                                    href={route('categorias.index')}
                                    active={route().current('categorias.*')}
                                >
                                    Categorias
                                </NavLink>
                                <NavLink
                                    href={route('marcas.index')}
                                    active={route().current('marcas.*')}
                                >
                                    Marcas
                                </NavLink>
                                <NavLink
                                    href={route('items.index')}
                                    active={route().current('items.*')}
                                >
                                    Itens
                                </NavLink>
                                {workspace && workspace.can_manage_users && (
                                    <NavLink
                                        href={route('users.index')}
                                        active={route().current('users.*')}
                                    >
                                        Usuários
                                    </NavLink>
                                )}
                                {workspace && workspace.can_access_logs && (
                                    <NavLink
                                        href={route('admin.logs.index')}
                                        active={route().current('admin.logs.*')}
                                    >
                                        Logs
                                    </NavLink>
                                )}
                            </div>
                        </div>

                        <div className="hidden sm:ms-6 sm:flex sm:items-center gap-4">
                            <ThemeToggle />

                            {/* Notification Bell */}
                            <Link
                                href={route('invitations.index')}
                                className="relative p-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 transition"
                            >
                                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                </svg>
                                {pendingInvitationsCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center">
                                        {pendingInvitationsCount > 9 ? '9+' : pendingInvitationsCount}
                                    </span>
                                )}
                            </Link>

                            <div className="relative">
                                <Dropdown>
                                    <Dropdown.Trigger>
                                        <span className="inline-flex rounded-md">
                                            <button
                                                type="button"
                                                className="inline-flex items-center rounded-md border border-transparent bg-white dark:bg-gray-800 px-3 py-2 text-sm font-medium leading-4 text-gray-500 dark:text-gray-400 transition duration-150 ease-in-out hover:text-gray-700 dark:hover:text-gray-200 focus:outline-none"
                                            >
                                                {user.nome}

                                                <svg
                                                    className="-me-0.5 ms-2 h-4 w-4"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    viewBox="0 0 20 20"
                                                    fill="currentColor"
                                                >
                                                    <path
                                                        fillRule="evenodd"
                                                        d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                                        clipRule="evenodd"
                                                    />
                                                </svg>
                                            </button>
                                        </span>
                                    </Dropdown.Trigger>

                                    <Dropdown.Content>
                                        <Dropdown.Link
                                            href={route('profile.edit')}
                                        >
                                            Perfil
                                        </Dropdown.Link>
                                        <Dropdown.Link
                                            href={route('invitations.index')}
                                        >
                                            Convites
                                            {pendingInvitationsCount > 0 && (
                                                <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                                                    {pendingInvitationsCount}
                                                </span>
                                            )}
                                        </Dropdown.Link>
                                        {auth.is_master_admin && (
                                            <Dropdown.Link
                                                href={route('master-admin.dashboard')}
                                                className="text-purple-600 dark:text-purple-400"
                                            >
                                                ⚡ Master Admin
                                            </Dropdown.Link>
                                        )}
                                        <Dropdown.Link
                                            href={route('logout')}
                                            method="post"
                                            as="button"
                                        >
                                            Sair
                                        </Dropdown.Link>
                                    </Dropdown.Content>
                                </Dropdown>
                            </div>
                        </div>

                        <div className="-me-2 flex items-center gap-2 sm:hidden">
                            <ThemeToggle />
                            
                            {/* Mobile Notification Bell */}
                            <Link
                                href={route('invitations.index')}
                                className="relative p-2 text-gray-500 dark:text-gray-400"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                                </svg>
                                {pendingInvitationsCount > 0 && (
                                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full h-4 w-4 flex items-center justify-center">
                                        {pendingInvitationsCount > 9 ? '9+' : pendingInvitationsCount}
                                    </span>
                                )}
                            </Link>

                            <button
                                onClick={() =>
                                    setShowingNavigationDropdown(
                                        (previousState) => !previousState,
                                    )
                                }
                                className="inline-flex items-center justify-center rounded-md p-2 text-gray-400 dark:text-gray-500 transition duration-150 ease-in-out hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-gray-500 dark:hover:text-gray-400 focus:bg-gray-100 dark:focus:bg-gray-700 focus:text-gray-500 dark:focus:text-gray-400 focus:outline-none"
                            >
                                <svg
                                    className="h-6 w-6"
                                    stroke="currentColor"
                                    fill="none"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        className={
                                            !showingNavigationDropdown
                                                ? 'inline-flex'
                                                : 'hidden'
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M4 6h16M4 12h16M4 18h16"
                                    />
                                    <path
                                        className={
                                            showingNavigationDropdown
                                                ? 'inline-flex'
                                                : 'hidden'
                                        }
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth="2"
                                        d="M6 18L18 6M6 6l12 12"
                                    />
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>

                <div
                    className={
                        (showingNavigationDropdown ? 'block' : 'hidden') +
                        ' sm:hidden'
                    }
                >
                    {/* Mobile workspace indicator */}
                    {workspace && (
                        <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-600 bg-indigo-50 dark:bg-indigo-900/30">
                            <div className="flex items-center justify-between">
                                <span className="text-sm font-medium text-indigo-700 dark:text-indigo-300">
                                    {workspace.nome}
                                </span>
                                <Link
                                    href={route('workspaces.index')}
                                    className="text-xs text-indigo-600 dark:text-indigo-400 underline"
                                >
                                    Trocar
                                </Link>
                            </div>
                        </div>
                    )}

                    <div className="space-y-1 pb-3 pt-2">
                        <ResponsiveNavLink
                            href={route('dashboard')}
                            active={route().current('dashboard')}
                        >
                            Painel
                        </ResponsiveNavLink>
                        <ResponsiveNavLink
                            href={route('categorias.index')}
                            active={route().current('categorias.*')}
                        >
                            Categorias
                        </ResponsiveNavLink>
                        <ResponsiveNavLink
                            href={route('marcas.index')}
                            active={route().current('marcas.*')}
                        >
                            Marcas
                        </ResponsiveNavLink>
                        <ResponsiveNavLink
                            href={route('items.index')}
                            active={route().current('items.*')}
                        >
                            Itens
                        </ResponsiveNavLink>
                        {workspace && workspace.can_manage_users && (
                            <ResponsiveNavLink
                                href={route('users.index')}
                                active={route().current('users.*')}
                            >
                                Usuários
                            </ResponsiveNavLink>
                        )}
                        {workspace && workspace.can_access_logs && (
                            <ResponsiveNavLink
                                href={route('admin.logs.index')}
                                active={route().current('admin.logs.*')}
                            >
                                Logs
                            </ResponsiveNavLink>
                        )}
                    </div>

                    <div className="border-t border-gray-200 dark:border-gray-600 pb-1 pt-4">
                        <div className="px-4">
                            <div className="text-base font-medium text-gray-800 dark:text-gray-200">
                                {user.nome}
                            </div>
                            <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                {user.email}
                            </div>
                        </div>

                        <div className="mt-3 space-y-1">
                            <ResponsiveNavLink href={route('profile.edit')}>
                                Perfil
                            </ResponsiveNavLink>
                            <ResponsiveNavLink href={route('invitations.index')}>
                                Convites
                                {pendingInvitationsCount > 0 && (
                                    <span className="ml-2 bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                                        {pendingInvitationsCount}
                                    </span>
                                )}
                            </ResponsiveNavLink>
                            {auth.is_master_admin && (
                                <ResponsiveNavLink href={route('master-admin.dashboard')}>
                                    ⚡ Master Admin
                                </ResponsiveNavLink>
                            )}
                            <ResponsiveNavLink
                                method="post"
                                href={route('logout')}
                                as="button"
                            >
                                Sair
                            </ResponsiveNavLink>
                        </div>
                    </div>
                </div>
            </nav>

            {header && (
                <header className="bg-white dark:bg-gray-800 shadow dark:shadow-gray-700/50">
                    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
                        {header}
                    </div>
                </header>
            )}

            <main>{children}</main>
        </div>
    );
}
