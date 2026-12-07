<?php

namespace Tests\Feature;

use App\Models\AuthUser;
use App\Models\CurrentUserSession;
use App\Models\TaskType;
use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\Test;
use Tests\TestCase;

class AuthAndTaskTest extends TestCase
{
    use RefreshDatabase;

    private const TEST_JWT_SECRET = 'test_secret_key_12345678901234567890';

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'app.env' => 'testing',
            'services.jwt_secret' => self::TEST_JWT_SECRET,
            'services.jwt_default_ttl_hours' => 12,
        ]);
    }

    #[Test]
    public function it_can_login_and_returns_a_jwt()
    {
        AuthUser::create([
            'user_id' => 'user_test_123',
            'username' => 'testadmin',
            'password_hash' => Hash::make('password123'),
        ]);

        $response = $this->postJson('/api/auth/login', [
            'username' => 'testadmin',
            'password' => 'password123',
        ]);

        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'user_info' => ['user_id', 'username'],
                     'token',
                     'expire_datetime',
                 ]);

        $this->assertDatabaseHas('current_user_session', [
            'user_id' => 'user_test_123',
        ]);
    }

    #[Test]
    public function it_blocks_unauthorized_requests()
    {
        $response = $this->getJson('/api/tasks');

        $response->assertStatus(401);
    }

    #[Test]
    public function it_can_create_a_task_when_authenticated()
    {
        $user = AuthUser::create([
            'user_id' => 'user_test_123',
            'username' => 'testadmin',
            'password_hash' => Hash::make('password123'),
        ]);

        $sessionId = 'session_123';
        $expireTime = now()->addHours(12);

        CurrentUserSession::create([
            'auth_session_id' => $sessionId,
            'user_id' => $user->user_id,
            'logon_datetime' => now(),
            'expire_datetime' => $expireTime,
        ]);

        $payload = [
            'iss' => 'my-api',
            'sub' => $user->user_id,
            'jti' => $sessionId,
            'iat' => now()->timestamp,
            'exp' => $expireTime->timestamp,
        ];
        $token = JWT::encode($payload, config('services.jwt_secret'), 'HS256');

        $taskType = TaskType::create([
            'id' => (string) Str::uuid(),
            'user_id' => $user->user_id,
            'name' => 'Work',
        ]);

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'X-User-Id' => $user->user_id,
        ])->postJson('/api/tasks', [
            'task_details' => 'Write tests',
            'from_datetime' => '2026-12-01 10:00:00',
            'to_datetime' => '2026-12-01 11:00:00',
            'from_timestamp' => 1764576000000,
            'to_timestamp' => 1764579600000,
            'task_type_id' => $taskType->id,
            'status' => 'planned',
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('tasks', [
            'user_id' => $user->user_id,
            'task_details' => 'Write tests',
        ]);
    }

    #[Test]
    public function it_returns_a_token_that_matches_the_session_id()
    {
        $user = AuthUser::create([
            'user_id' => 'user_test_123',
            'username' => 'testadmin',
            'password_hash' => Hash::make('password123'),
        ]);

        $response = $this->postJson('/api/auth/login', [
            'username' => 'testadmin',
            'password' => 'password123',
        ]);

        $token = $response->json('token');
        $decoded = JWT::decode($token, new Key(config('services.jwt_secret'), 'HS256'));

        $this->assertDatabaseHas('current_user_session', [
            'auth_session_id' => $decoded->jti,
            'user_id' => $user->user_id,
        ]);
    }

    #[Test]
    public function it_cannot_create_task_for_another_user()
    {
        $userA = AuthUser::create([
            'user_id' => 'user_A',
            'username' => 'A',
            'password_hash' => Hash::make('passwordA'),
        ]);
        $userB = AuthUser::create([
            'user_id' => 'user_B',
            'username' => 'B',
            'password_hash' => Hash::make('passwordB'),
        ]);

        CurrentUserSession::create([
            'auth_session_id' => 'session_A',
            'user_id' => $userA->user_id,
            'logon_datetime' => now(),
            'expire_datetime' => now()->addHours(12),
        ]);

        $token = JWT::encode([
            'sub' => $userA->user_id,
            'jti' => 'session_A',
            'exp' => now()->addHours(12)->timestamp,
        ], config('services.jwt_secret'), 'HS256');

        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'X-User-Id' => $userB->user_id,
        ])->getJson('/api/tasks');

        $response->assertStatus(403);
    }
}