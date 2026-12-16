<?php
declare(strict_types=1);

final class Content
{
    public function __construct(private PDO $connection) {}

    public function get(): array
    {
        $statement = $this->connection->prepare(
            'SELECT name, subtitle, photo, about_text, skills_text, contact_text FROM portfolio_content WHERE id = :id'
        );
        $statement->execute(['id' => 1]);
        return $statement->fetch() ?: [];
    }

    public function update(array $data): array
    {
        $statement = $this->connection->prepare(
            'UPDATE portfolio_content SET name = :name, subtitle = :subtitle, photo = :photo,
             about_text = :about_text, skills_text = :skills_text, contact_text = :contact_text WHERE id = :id'
        );
        $statement->execute($data + ['id' => 1]);
        return $this->get();
    }
}
