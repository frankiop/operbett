<?php
declare(strict_types=1);

/**
 * Normaliza el estatus de una actividad. Si no es válido regresa el valor por defecto.
 *
 * @param mixed       $value   Valor recibido desde la petición.
 * @param string|null $default Valor a regresar si el estatus no es válido.
 */
function normalize_activity_status($value, ?string $default = 'en_proceso'): ?string
{
    if ($value === null || $value === '') {
        return $default;
    }

    $value = strtolower(trim((string) $value));
    $allowed = ['realizado', 'no_realizado', 'en_proceso'];

    if (!in_array($value, $allowed, true)) {
        return $default;
    }

    return $value;
}

/**
 * Asegura que la tabla activities tenga la columna status y regresa true si existe.
 */
function ensure_activity_status_column(PDO $pdo): bool
{
    static $cached = null;

    if ($cached !== null) {
        return $cached;
    }

    try {
        $check = $pdo->query("SHOW COLUMNS FROM activities LIKE 'status'");
        if ($check && $check->rowCount() > 0) {
            $cached = true;
            return true;
        }
    } catch (Throwable $e) {
        // continuar con intento de creación
    }

    try {
        $pdo->exec("ALTER TABLE activities ADD COLUMN status ENUM('en_proceso','realizado','no_realizado') NOT NULL DEFAULT 'en_proceso'");
        $cached = true;
        return true;
    } catch (Throwable $e) {
        $cached = false;
        return false;
    }
}
