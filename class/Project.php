<?php
declare(strict_types=1);

final class Project
{
    public function __construct(private PDO $connection) {}

    public function getAll(): array
    {
        return $this->connection->query(
            'SELECT id, title, description, project_url, thumbnail, sort_order FROM projects ORDER BY sort_order ASC, id ASC'
        )->fetchAll();
    }

    public function getById(int $id): ?array
    {
        $statement = $this->connection->prepare(
            'SELECT id, title, description, project_url, thumbnail, sort_order FROM projects WHERE id = :id'
        );
        $statement->execute(['id' => $id]);
        return $statement->fetch() ?: null;
    }

    public function create(array $data): array
    {
        $statement = $this->connection->prepare(
            'INSERT INTO projects (title, description, project_url, thumbnail, sort_order)
             VALUES (:title, :description, :project_url, :thumbnail, :sort_order)'
        );
        $statement->execute($data);
        return $this->getById((int) $this->connection->lastInsertId());
    }

    public function update(int $id, array $data): ?array
    {
        $statement = $this->connection->prepare(
            'UPDATE projects SET title = :title, description = :description, project_url = :project_url,
             thumbnail = :thumbnail, sort_order = :sort_order WHERE id = :id'
        );
        $statement->execute($data + ['id' => $id]);
        return $this->getById($id);
    }

    public function delete(int $id): bool
    {
        $statement = $this->connection->prepare('DELETE FROM projects WHERE id = :id');
        $statement->execute(['id' => $id]);
        return $statement->rowCount() > 0;
    }
}
