<?php
 
namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class SecurityHeaders
{
    public function handle(Request $request, Closure $next)
    {
        $isHttps = $request->isSecure()
            || strtolower((string) $request->header('X-Forwarded-Proto')) === 'https';

        // 👈 MOVED TO THE TOP: Redirect BEFORE controller logic runs
        if (app()->environment('production') && !$isHttps) {
            $httpsUrl = 'https://' . $request->getHttpHost() . $request->getRequestUri();
            return redirect()->to($httpsUrl, 301);
        }

        $response = $next($request);

        // HSTS (only in production and over HTTPS)
        if (app()->environment('production') && $isHttps) {
            $response->headers->set(
                'Strict-Transport-Security',
                'max-age=31536000; includeSubDomains'
            );
        }

        // Baseline browser hardening headers
        $response->headers->set('X-Content-Type-Options', 'nosniff');
        $response->headers->set('X-Frame-Options', 'DENY');
        $response->headers->set('Referrer-Policy', 'strict-origin-when-cross-origin');

        // CSP
        $response->headers->set(
            'Content-Security-Policy',
            "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'"
        );

        return $response;
    }
}