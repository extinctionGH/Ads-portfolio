<?php
declare(strict_types=1);

final class Database
{
    public function getConnection(): PDO
    {
        $host = getenv('PORTFOLIO_DB_HOST') ?: '127.0.0.1';
        $name = getenv('PORTFOLIO_DB_NAME') ?: 'portfolio_cms';
        $user = getenv('PORTFOLIO_DB_USER') ?: 'root';
        $password = getenv('PORTFOLIO_DB_PASSWORD') ?: '';

        return new PDO(
            "mysql:host={$host};dbname={$name};charset=utf8mb4",
            $user,
            $password,
            [
                PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
                PDO::ATTR_EMULATE_PREPARES => false,
            ]
        );
    }
}
