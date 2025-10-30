-- Ejecuta esto en la MISMA base indicada en Conexion.php
-- Crea la tabla principal para tus leads (clientes/prospectos)
CREATE TABLE IF NOT EXISTS `leads` (
  `id` INT NOT NULL AUTO_INCREMENT,
  `company` VARCHAR(150) NOT NULL,
  `phone` VARCHAR(32) DEFAULT NULL,
  `whatsapp` VARCHAR(32) DEFAULT NULL,
  `email` VARCHAR(150) DEFAULT NULL,
  `lead_source` VARCHAR(20) NOT NULL,        -- Inbound | Outbound | Evento | Referencia | Otro
  `agent` VARCHAR(100) NOT NULL,             -- nombre del agente asignado
  `classification` VARCHAR(20) NOT NULL DEFAULT 'Prospecto', -- Prospecto | Cliente | Perdido
  `industry` VARCHAR(100) DEFAULT NULL,      -- Sector / Rubro
  `stage` VARCHAR(20) NOT NULL DEFAULT 'Contacto',           -- Etapa de venta
  `date_in` DATE NOT NULL,                   -- Fecha de ingreso
  `created_by` INT DEFAULT NULL,             -- id del usuario que lo creó (users.id)
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_stage` (`stage`),
  KEY `idx_agent` (`agent`),
  KEY `idx_date_in` (`date_in`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

