CREATE TABLE `appointments` (
	`ref` text PRIMARY KEY NOT NULL,
	`secret` text NOT NULL,
	`name` text NOT NULL,
	`phone` text NOT NULL,
	`service` text NOT NULL,
	`day` text NOT NULL,
	`period` text NOT NULL,
	`slot` text,
	`status` text NOT NULL,
	`created` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `appointments_secret_unique` ON `appointments` (`secret`);--> statement-breakpoint
CREATE UNIQUE INDEX `one_visit_per_slot` ON `appointments` (`slot`) WHERE status = 'confirmed';--> statement-breakpoint
CREATE TABLE `slots` (
	`slot` text PRIMARY KEY NOT NULL
);
