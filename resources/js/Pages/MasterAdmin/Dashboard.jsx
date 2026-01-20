import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Bar, Line, Doughnut, Pie } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    BarElement,
    LineElement,
    PointElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

export default function Dashboard({
    globalStats,
    workspaces,
    itemGrowth,
    userGrowth,
    workspaceGrowth,
    activityByType,
    invitationFunnel,
    membersByRole,
    topCategories,
    topBrands,
    inventoryByWorkspace,
    recentLogs,
}) {
    const [activeTab, setActiveTab] = useState('overview');

    // Chart options
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                labels: {
                    color: '#9CA3AF',
                },
            },
        },
        scales: {
            x: {
                ticks: { color: '#9CA3AF' },
                grid: { color: 'rgba(75, 85, 99, 0.3)' },
            },
            y: {
                ticks: { color: '#9CA3AF' },
                grid: { color: 'rgba(75, 85, 99, 0.3)' },
            },
        },
    };

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
                labels: { color: '#9CA3AF' },
            },
        },
    };

    // Growth chart data
    const growthChartData = {
        labels: userGrowth.map(item => item.month),
        datasets: [
            {
                label: 'Usuários',
                data: userGrowth.map(item => item.count),
                borderColor: 'rgb(99, 102, 241)',
                backgroundColor: 'rgba(99, 102, 241, 0.1)',
                fill: true,
                tension: 0.4,
            },
            {
                label: 'Workspaces',
                data: workspaceGrowth.map(item => item.count),
                borderColor: 'rgb(34, 197, 94)',
                backgroundColor: 'rgba(34, 197, 94, 0.1)',
                fill: true,
                tension: 0.4,
            },
            {
                label: 'Itens',
                data: itemGrowth.map(item => item.count),
                borderColor: 'rgb(249, 115, 22)',
                backgroundColor: 'rgba(249, 115, 22, 0.1)',
                fill: true,
                tension: 0.4,
            },
        ],
    };

    // Activity by type chart
    const activityChartData = {
        labels: activityByType.map(item => item.type),
        datasets: [
            {
                label: 'Ações',
                data: activityByType.map(item => item.count),
                backgroundColor: [
                    'rgba(99, 102, 241, 0.8)',
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(249, 115, 22, 0.8)',
                    'rgba(236, 72, 153, 0.8)',
                    'rgba(14, 165, 233, 0.8)',
                    'rgba(168, 85, 247, 0.8)',
                    'rgba(234, 179, 8, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                ],
            },
        ],
    };

    // Members by role chart
    const membersChartData = {
        labels: ['Proprietários', 'Admins', 'Gestores'],
        datasets: [
            {
                data: [membersByRole.owners, membersByRole.admins, membersByRole.gestores],
                backgroundColor: [
                    'rgba(168, 85, 247, 0.8)',
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(34, 197, 94, 0.8)',
                ],
                borderColor: [
                    'rgb(168, 85, 247)',
                    'rgb(59, 130, 246)',
                    'rgb(34, 197, 94)',
                ],
                borderWidth: 2,
            },
        ],
    };

    // Invitation funnel chart
    const invitationChartData = {
        labels: ['Pendentes', 'Aceitos', 'Recusados'],
        datasets: [
            {
                data: [invitationFunnel.pending, invitationFunnel.accepted, invitationFunnel.declined],
                backgroundColor: [
                    'rgba(234, 179, 8, 0.8)',
                    'rgba(34, 197, 94, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                ],
            },
        ],
    };

    // Inventory by workspace chart
    const inventoryChartData = {
        labels: inventoryByWorkspace.map(item => item.nome),
        datasets: [
            {
                label: 'Valor em Estoque (R$)',
                data: inventoryByWorkspace.map(item => item.value),
                backgroundColor: 'rgba(99, 102, 241, 0.8)',
            },
        ],
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('pt-BR', {
            style: 'currency',
            currency: 'BRL',
        }).format(value);
    };

    return (
        <div className="min-h-screen bg-gray-900">
            <Head title="Master Admin - Dashboard" />

            {/* Header */}
            <header className="bg-gray-800 border-b border-gray-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                                </svg>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-white">Master Admin</h1>
                                <p className="text-sm text-gray-400">Painel de Analytics da Plataforma</p>
                            </div>
                        </div>
                        <Link
                            href={route('dashboard')}
                            className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-gray-200 rounded-lg transition"
                        >
                            ← Voltar ao App
                        </Link>
                    </div>
                </div>
            </header>

            {/* Tabs */}
            <div className="bg-gray-800/50 border-b border-gray-700">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <nav className="flex gap-4">
                        {['overview', 'workspaces', 'activity'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`py-4 px-2 text-sm font-medium border-b-2 transition ${
                                    activeTab === tab
                                        ? 'border-purple-500 text-purple-400'
                                        : 'border-transparent text-gray-400 hover:text-gray-300'
                                }`}
                            >
                                {tab === 'overview' && 'Visão Geral'}
                                {tab === 'workspaces' && 'Workspaces'}
                                {tab === 'activity' && 'Atividade'}
                            </button>
                        ))}
                    </nav>
                </div>
            </div>

            {/* Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {activeTab === 'overview' && (
                    <div className="space-y-8">
                        {/* Stats Cards */}
                        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
                            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                                <p className="text-gray-400 text-sm">Workspaces</p>
                                <p className="text-3xl font-bold text-white mt-2">{globalStats.workspaces}</p>
                            </div>
                            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                                <p className="text-gray-400 text-sm">Usuários</p>
                                <p className="text-3xl font-bold text-white mt-2">{globalStats.users}</p>
                            </div>
                            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                                <p className="text-gray-400 text-sm">Itens</p>
                                <p className="text-3xl font-bold text-white mt-2">{globalStats.items}</p>
                            </div>
                            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                                <p className="text-gray-400 text-sm">Marcas</p>
                                <p className="text-3xl font-bold text-white mt-2">{globalStats.brands}</p>
                            </div>
                            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                                <p className="text-gray-400 text-sm">Categorias</p>
                                <p className="text-3xl font-bold text-white mt-2">{globalStats.categories}</p>
                            </div>
                            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                                <p className="text-gray-400 text-sm">Valor Total</p>
                                <p className="text-xl font-bold text-green-400 mt-2">
                                    {formatCurrency(globalStats.total_inventory_value)}
                                </p>
                            </div>
                        </div>

                        {/* Charts Row 1 */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                                <h3 className="text-lg font-semibold text-white mb-4">Crescimento (6 meses)</h3>
                                <div className="h-64">
                                    <Line data={growthChartData} options={chartOptions} />
                                </div>
                            </div>
                            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                                <h3 className="text-lg font-semibold text-white mb-4">Atividade por Tipo</h3>
                                <div className="h-64">
                                    <Bar data={activityChartData} options={chartOptions} />
                                </div>
                            </div>
                        </div>

                        {/* Charts Row 2 */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                                <h3 className="text-lg font-semibold text-white mb-4">Membros por Cargo</h3>
                                <div className="h-48">
                                    <Doughnut data={membersChartData} options={doughnutOptions} />
                                </div>
                            </div>
                            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                                <h3 className="text-lg font-semibold text-white mb-4">Funil de Convites</h3>
                                <div className="h-48">
                                    <Pie data={invitationChartData} options={doughnutOptions} />
                                </div>
                                <p className="text-center text-sm text-gray-400 mt-2">
                                    Taxa de Aceite: <span className="text-green-400 font-semibold">{invitationFunnel.acceptance_rate}%</span>
                                </p>
                            </div>
                            <div className="bg-gray-800 rounded-xl p-6 border border-gray-700">
                                <h3 className="text-lg font-semibold text-white mb-4">Valor por Workspace</h3>
                                <div className="h-48">
                                    <Bar data={inventoryChartData} options={{...chartOptions, indexAxis: 'y'}} />
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === 'workspaces' && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-semibold text-white">Todos os Workspaces</h2>
                        <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
                            <table className="min-w-full divide-y divide-gray-700">
                                <thead className="bg-gray-700/50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Workspace</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Proprietário</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Membros</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Itens</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Valor Estoque</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Criado em</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-700">
                                    {workspaces.map((ws) => (
                                        <tr key={ws.id} className="hover:bg-gray-700/30">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{ws.nome}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{ws.owner_nome}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{ws.members_count}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{ws.items_count}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-green-400">{formatCurrency(ws.inventory_value)}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{ws.created_at}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {activeTab === 'activity' && (
                    <div className="space-y-6">
                        <h2 className="text-xl font-semibold text-white">Atividade Recente</h2>
                        <div className="bg-gray-800 rounded-xl border border-gray-700 overflow-hidden">
                            <table className="min-w-full divide-y divide-gray-700">
                                <thead className="bg-gray-700/50">
                                    <tr>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Usuário</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Workspace</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Ação</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Entidade</th>
                                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-300 uppercase">Quando</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-700">
                                    {recentLogs.map((log) => (
                                        <tr key={log.id} className="hover:bg-gray-700/30">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-white">{log.user}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-300">{log.workspace}</td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                                    log.action === 'create' ? 'bg-green-900 text-green-200' :
                                                    log.action === 'update' ? 'bg-blue-900 text-blue-200' :
                                                    log.action === 'delete' ? 'bg-red-900 text-red-200' :
                                                    log.action === 'login' ? 'bg-purple-900 text-purple-200' :
                                                    'bg-gray-700 text-gray-200'
                                                }`}>
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{log.table || '-'}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-400">{log.timestamp}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
