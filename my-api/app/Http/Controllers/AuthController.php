<?php

namespace App\Http\Controllers;

use App\Models\AuthUser;
use App\Models\CurrentUserSession;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|string',
            'password' => 'required|string',
        ]);

        $user = AuthUser::where('username', $request->username)->first();

        if (!$user || !Hash::check($request->password, $user->password_hash)) {
            return response()->json(['error' => 'Invalid credentials'], 401);
        }

        $secret = config('services.jwt.secret');
        if (!is_string($secret) || strlen($secret) < 32) {
            return response()->json(['error' => 'Server auth configuration error'], 500);
        }

        // Purge expired sessions to limit retention of IP / user-agent records
        CurrentUserSession::where('expire_datetime', '<=', now())->delete();

        // ✅ Revoke all previous sessions for this user so only the newly issued
        // token is valid immediately after login. This prevents stale in-flight
        // requests carrying yesterday's token from racing with the new session.
        CurrentUserSession::where('user_id', $user->user_id)->delete();

        // TTL Resolution (clamped to 1-24 hours)
        $defaultTtl = (int) config('services.jwt.ttl', 12);

        $ttl = $user->jwt_ttl_hours ?? $defaultTtl;
        $ttl = max(1, min(24, (int) $ttl));

        $now = now();
        $expireDatetime = $now->copy()->addHours($ttl);
        $authSessionId = Str::random(64);

        CurrentUserSession::create([
            'auth_session_id' => $authSessionId,
            'user_id' => $user->user_id,
            'logon_datetime' => $now,
            'expire_datetime' => $expireDatetime,
            'user_agent' => $request->userAgent(),
            'ip' => $request->ip(),
        ]);

        $payload = [
            'iss' => 'my-api',
            'sub' => (string) $user->user_id,
            'jti' => $authSessionId,
            'iat' => $now->timestamp,
            'exp' => $expireDatetime->timestamp,
        ];

        $token = JWT::encode($payload, $secret, 'HS256');

        return response()->json([
            'user_info' => [
                'user_id' => $user->user_id,
                'username' => $user->username,
            ],
            'token' => $token,
            'expire_datetime' => $expireDatetime->toIso8601String(),
        ]);
    }

    public function logout(Request $request)
    {
        $session = $request->attributes->get('auth_session');
        if ($session instanceof CurrentUserSession) {
            $session->delete();
            return response()->json(['message' => 'Logged out successfully']);
        }
 
        $secret = config('services.jwt.secret');
        if (!is_string($secret) || strlen($secret) < 32) {
            return response()->json(['error' => 'Server auth configuration error'], 500);
        }

        $authHeader = $request->header('Authorization');
        if (!$authHeader || !str_starts_with($authHeader, 'Bearer ')) {
            return response()->json(['error' => 'Missing token'], 401);
        }

        $token = trim(substr($authHeader, 7));

        try {
            $decoded = JWT::decode($token, new Key($secret, 'HS256'));
        } catch (\Throwable $e) {
            return response()->json(['error' => 'Invalid or expired token'], 401);
        }

        $jti = $decoded->jti ?? null;
        if (is_string($jti) && $jti !== '') {
            CurrentUserSession::where('auth_session_id', $jti)->delete();
        }

        return response()->json(['message' => 'Logged out successfully']);
    }
}