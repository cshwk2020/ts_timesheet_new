<?php

namespace Tests\Feature;

use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use App\Models\AuthUser;
use App\Models\Task;
use App\Models\TaskType;
use App\Models\CurrentUserSession;
use Firebase\JWT\JWT;
use Illuminate\Support\Facades\Hash;
use PHPUnit\Framework\Attributes\Test;

class AuthAndTaskTest extends TestCase
{
    // 👈 This resets your DB for every test
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        
        // Ensure the JWT secret is set for testing
        config(['app.env' => 'testing']);
        putenv('JWT_SECRET=test_secret_key_12345678901234567890');
    }

    #[Test]
    public function it_can_login_and_returns_a_jwt()
    {
        // 1. Create a user
        AuthUser::create([
            'user_id' => 'user_test_123',
            'username' => 'testadmin',
            'password_hash' => Hash::make('password123'),
        ]);

        // 2. Hit the login API
        $response = $this->postJson('/api/auth/login', [
            'username' => 'testadmin',
            'password' => 'password123',
        ]);

        // 3. Assert it returns 200 and a token
        $response->assertStatus(200)
                 ->assertJsonStructure([
                     'user_info' => ['user_id', 'username'],
                     'token',
                     'expire_datetime'
                 ]);
                 
        // Check that the session was saved to DB
        $this->assertDatabaseHas('current_user_session', [
            'user_id' => 'user_test_123'
        ]);
    }

    #[Test]
    public function it_blocks_unauthorized_requests()
    {
        $response = $this->getJson('/api/tasks');
        
        $response->assertStatus(401);
    }

    /** @test */
    public function it_can_create_a_task_when_authenticated()
    {
        // 1. Setup User and Session Manually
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

        // 2. Generate a valid JWT manually using our package
        $payload = [
            'iss' => 'my-api',
            'sub' => $user->user_id,
            'jti' => $sessionId,
            'iat' => now()->timestamp,
            'exp' => $expireTime->timestamp,
        ];
        $token = JWT::encode($payload, env('JWT_SECRET'), 'HS256');

        // 3. Create a TaskType (needed for the task)
        TaskType::create([
            'id' => \Illuminate\Support\Str::uuid(),
            'user_id' => $user->user_id,
            'name' => 'Work',
        ]);
        $taskTypeId = TaskType::first()->id;

        // 4. Hit the API with the JWT and X-User-Id header
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'X-User-Id' => $user->user_id,
        ])->postJson('/api/tasks', [
            'task_details' => 'Write tests',
            'from_datetime' => '2026-12-01 10:00:00',
            'to_datetime' => '2026-12-01 11:00:00',
            'from_timestamp' => 1764576000000, // Example timestamps
            'to_timestamp' => 1764579600000,
            'task_type_id' => $taskTypeId,
            'status' => 'planned',
        ]);

        // 5. Assert success and DB save
        $response->assertStatus(201);
        $this->assertDatabaseHas('tasks', [
            'user_id' => $user->user_id,
            'task_details' => 'Write tests',
        ]);
    }

    /** @test */
    public function it_returns_a_token_that_matches_the_session_id()
    {
        // 1. Create user
        $user = AuthUser::create([
            'user_id' => 'user_test_123',
            'username' => 'testadmin',
            'password_hash' => Hash::make('password123'),
        ]);

        // 2. Login
        $response = $this->postJson('/api/auth/login', [
            'username' => 'testadmin',
            'password' => 'password123',
        ]);

        $token = $response->json('token');

        // 3. Decode the token to get the 'jti' (auth_session_id)
        $decoded = \Firebase\JWT\JWT::decode($token, new \Firebase\JWT\Key(env('JWT_SECRET'), 'HS256'));
        $sessionIdInToken = $decoded->jti;

        // 4. Assert that this ID actually exists in the DB
        $this->assertDatabaseHas('current_user_session', [
            'auth_session_id' => $sessionIdInToken,
            'user_id' => $user->user_id,
        ]);
    }


    /** @test */
    public function it_cannot_create_task_for_another_user()
    {
        // 1. Create User A and User B
        $userA = AuthUser::create(['user_id' => 'user_A', 'username' => 'A', 'password_hash' => 'hash']);
        $userB = AuthUser::create(['user_id' => 'user_B', 'username' => 'B', 'password_hash' => 'hash']);

        // Session for User A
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
        ], env('JWT_SECRET'), 'HS256');

        // 2. Try to pass X-User-Id of User B while using User A's token
        $response = $this->withHeaders([
            'Authorization' => 'Bearer ' . $token,
            'X-User-Id' => $userB->user_id, // 👈 Attack!
        ])->getJson('/api/tasks');

        // 3. Assert it is blocked (403 Forbidden)
        $response->assertStatus(403);
    }
}