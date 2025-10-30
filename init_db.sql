CREATE DATABASE IF NOT EXISTS `operbett` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `operbett`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL UNIQUE,
  `password` varchar(255) NOT NULL,
  `role` enum('admin','agent') NOT NULL DEFAULT 'agent',
  `created_at` timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Para bases ya existentes, ejecuta manualmente:
-- ALTER TABLE `users` ADD COLUMN `role` enum('admin','agent') NOT NULL DEFAULT 'agent' AFTER `password`;
