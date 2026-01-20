<?php

namespace App\Http\Controllers;

use App\Models\Categoria;
use App\Models\Item;
use App\Models\Log;
use App\Models\Marca;
use App\Models\User;
use App\Models\Workspace;
use App\Models\WorkspaceInvitation;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class MasterAdminController extends Controller
{
    public function dashboard()
    {
        // Global counts
        $globalStats = [
            'workspaces' => Workspace::whereNull('deleted_at')->where('active', true)->count(),
            'users' => User::whereNull('deleted_at')->where('active', true)->count(),
            'items' => Item::whereNull('deleted_at')->count(),
            'brands' => Marca::whereNull('deleted_at')->count(),
            'categories' => Categoria::whereNull('deleted_at')->count(),
            'total_inventory_value' => Item::whereNull('deleted_at')->sum(DB::raw('valor * estoque')) ?? 0,
        ];

        // Workspaces with member counts
        $workspaces = Workspace::whereNull('deleted_at')
            ->where('active', true)
            ->withCount(['members' => fn($q) => $q->wherePivot('active', true)])
            ->with('owner:id,nome,email')
            ->get()
            ->map(function ($ws) {
                $itemCount = Item::where('workspace_id', $ws->id)->whereNull('deleted_at')->count();
                $inventoryValue = Item::where('workspace_id', $ws->id)
                    ->whereNull('deleted_at')
                    ->sum(DB::raw('valor * estoque')) ?? 0;
                
                return [
                    'id' => $ws->id,
                    'nome' => $ws->nome,
                    'owner_nome' => $ws->owner->nome ?? 'N/A',
                    'members_count' => $ws->members_count + 1, // +1 for owner
                    'items_count' => $itemCount,
                    'inventory_value' => $inventoryValue,
                    'created_at' => $ws->created_at->format('d/m/Y'),
                ];
            });

        // Item growth trend (last 6 months)
        $itemGrowth = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $month = $date->format('Y-m');
            $monthLabel = $date->translatedFormat('M/Y');
            $count = Item::whereNull('deleted_at')
                ->whereYear('created_at', $date->year)
                ->whereMonth('created_at', $date->month)
                ->count();
            $itemGrowth[] = ['month' => $monthLabel, 'count' => $count];
        }

        // User registrations trend (last 6 months)
        $userGrowth = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $monthLabel = $date->translatedFormat('M/Y');
            $count = User::whereNull('deleted_at')
                ->whereYear('created_at', $date->year)
                ->whereMonth('created_at', $date->month)
                ->count();
            $userGrowth[] = ['month' => $monthLabel, 'count' => $count];
        }

        // Workspace creation trend (last 6 months)
        $workspaceGrowth = [];
        for ($i = 5; $i >= 0; $i--) {
            $date = now()->subMonths($i);
            $monthLabel = $date->translatedFormat('M/Y');
            $count = Workspace::whereNull('deleted_at')
                ->whereYear('created_at', $date->year)
                ->whereMonth('created_at', $date->month)
                ->count();
            $workspaceGrowth[] = ['month' => $monthLabel, 'count' => $count];
        }

        // Activity by action type
        $activityByType = Log::select('action_type', DB::raw('count(*) as count'))
            ->groupBy('action_type')
            ->orderByDesc('count')
            ->get()
            ->map(fn($item) => ['type' => $item->action_type, 'count' => $item->count]);

        // Invitation funnel
        $invitationFunnel = [
            'pending' => WorkspaceInvitation::where('status', 'pending')->count(),
            'accepted' => WorkspaceInvitation::where('status', 'accepted')->count(),
            'declined' => WorkspaceInvitation::where('status', 'declined')->count(),
        ];
        $invitationFunnel['total'] = array_sum($invitationFunnel);
        $invitationFunnel['acceptance_rate'] = $invitationFunnel['total'] > 0 
            ? round(($invitationFunnel['accepted'] / $invitationFunnel['total']) * 100, 1) 
            : 0;

        // Members by role (global)
        $membersByRole = [
            'owners' => Workspace::whereNull('deleted_at')->where('active', true)->count(),
            'admins' => DB::table('workspace_user')
                ->join('workspaces', 'workspace_user.workspace_id', '=', 'workspaces.id')
                ->whereNull('workspaces.deleted_at')
                ->where('workspaces.active', true)
                ->where('workspace_user.role', 'admin')
                ->where('workspace_user.active', true)
                ->count(),
            'gestores' => DB::table('workspace_user')
                ->join('workspaces', 'workspace_user.workspace_id', '=', 'workspaces.id')
                ->whereNull('workspaces.deleted_at')
                ->where('workspaces.active', true)
                ->where('workspace_user.role', 'gestor_de_estoque')
                ->where('workspace_user.active', true)
                ->count(),
        ];

        // Top categories by item count
        $topCategories = Categoria::whereNull('deleted_at')
            ->withCount(['items' => fn($q) => $q->whereNull('deleted_at')])
            ->orderByDesc('items_count')
            ->limit(10)
            ->get()
            ->map(fn($c) => ['nome' => $c->nome, 'count' => $c->items_count]);

        // Top brands by item count
        $topBrands = Marca::whereNull('deleted_at')
            ->withCount(['items' => fn($q) => $q->whereNull('deleted_at')])
            ->orderByDesc('items_count')
            ->limit(10)
            ->get()
            ->map(fn($b) => ['nome' => $b->nome, 'count' => $b->items_count]);

        // Inventory value by workspace (top 10)
        $inventoryByWorkspace = Workspace::whereNull('deleted_at')
            ->where('active', true)
            ->get()
            ->map(function ($ws) {
                $value = Item::where('workspace_id', $ws->id)
                    ->whereNull('deleted_at')
                    ->sum(DB::raw('valor * estoque')) ?? 0;
                return ['nome' => $ws->nome, 'value' => $value];
            })
            ->sortByDesc('value')
            ->take(10)
            ->values();

        // Recent logs
        $recentLogs = Log::with(['user:id,nome', 'workspace:id,nome'])
            ->orderByDesc('action_timestamp')
            ->limit(20)
            ->get()
            ->map(fn($log) => [
                'id' => $log->id,
                'user' => $log->user->nome ?? 'Sistema',
                'workspace' => $log->workspace->nome ?? 'Global',
                'action' => $log->action_type,
                'table' => $log->action_table,
                'timestamp' => $log->action_timestamp->diffForHumans(),
            ]);

        return Inertia::render('MasterAdmin/Dashboard', [
            'globalStats' => $globalStats,
            'workspaces' => $workspaces,
            'itemGrowth' => $itemGrowth,
            'userGrowth' => $userGrowth,
            'workspaceGrowth' => $workspaceGrowth,
            'activityByType' => $activityByType,
            'invitationFunnel' => $invitationFunnel,
            'membersByRole' => $membersByRole,
            'topCategories' => $topCategories,
            'topBrands' => $topBrands,
            'inventoryByWorkspace' => $inventoryByWorkspace,
            'recentLogs' => $recentLogs,
        ]);
    }
}
