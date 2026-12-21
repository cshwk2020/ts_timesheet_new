<?php
 
namespace App\Http\Middleware;

use Closure;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use App\Models\CurrentUserSession;
use App\Models\AuthUser;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class JwtAuthMiddleware
{
    public function handle(Request $request, Closure $next): Response
    {
        $authHeader = $request->header('Authorization');
        if (!$authHeader || !str_starts_with($authHeader, 'Bearer ')) {
            return response()->json(['error' => 'Missing token'], 401);
        }

        $token = trim(substr($authHeader, 7));
        if ($token === '') {
            return response()->json(['error' => 'Missing token'], 401);
        }

        $secret = config('services.jwt.secret');
        if (!is_string($secret) || strlen($secret) < 32) {
            return response()->json(['error' => 'Server auth configuration error'], 500);
        }

        try {
            $decoded = JWT::decode($token, new Key($secret, 'HS256'));
        } catch (\Throwable $e) {
            return response()->json(['error' => 'Invalid or expired token'], 401);
        }

        $jti = $decoded->jti ?? null;
        if (!is_string($jti) || $jti === '') {
            return response()->json(['error' => 'Invalid token claims'], 401);
        }

        $rawSub = $decoded->sub ?? null;
        if (!is_scalar($rawSub) || (string) $rawSub === '') {
            return response()->json(['error' => 'Invalid token subject'], 401);
        }
        $subjectId = (string) $rawSub;

        $session = CurrentUserSession::where('auth_session_id', $jti)->first();
        if (!$session || $session->expire_datetime <= now()) {
            return response()->json(['error' => 'Session revoked or expired'], 401);
        }

        // --- DEFENSE IN DEPTH: Check X-User-Id header ---
        $headerUserId = $request->header('X-User-Id');
        if ($headerUserId !== null && $headerUserId !== '' && (string) $headerUserId !== $subjectId) {
            return response()->json(['error' => 'Unauthorized: User ID mismatch'], 403);
        }

        if ((string) $session->user_id !== $subjectId) {
            return response()->json(['error' => 'Token mismatch'], 401);
        }

        $user = AuthUser::find($session->user_id);
        if (!$user) {
            return response()->json(['error' => 'User account disabled'], 401);
        }

        auth()->login($user);
        $request->attributes->set('auth_session', $session);

        return $next($request);
    }
}