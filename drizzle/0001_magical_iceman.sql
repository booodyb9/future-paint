CREATE TABLE `content_drafts` (
	`record_id` text PRIMARY KEY NOT NULL,
	`payload` text NOT NULL,
	`base_version` integer NOT NULL,
	`revision` integer DEFAULT 1 NOT NULL,
	`updated_at` text NOT NULL
);
