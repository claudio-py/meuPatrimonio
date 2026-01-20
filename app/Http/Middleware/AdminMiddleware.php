<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class AdminMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        $workspace = $request->attributes->get('workspace');

        if (!$user || !$workspace) {
            abort(403, 'Acesso não autorizado.');
        }

        if (!$user->canAccessLogs($workspace)) {
            abort(403, 'Acesso não autorizado.');
        }

        return $next($request);
    }
}
