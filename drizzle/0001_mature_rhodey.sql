CREATE TABLE `paint_projects` (
	`id` int AUTO_INCREMENT NOT NULL,
	`publicId` varchar(64) NOT NULL,
	`name` varchar(160) NOT NULL,
	`projectType` varchar(32) NOT NULL DEFAULT 'indoor',
	`calculatorInputs` text NOT NULL,
	`selectedColors` text NOT NULL,
	`shoppingList` text NOT NULL,
	`quotationItems` text NOT NULL,
	`totals` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `paint_projects_id` PRIMARY KEY(`id`),
	CONSTRAINT `paint_projects_publicId_unique` UNIQUE(`publicId`)
);
--> statement-breakpoint
CREATE TABLE `project_photos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectPublicId` varchar(64) NOT NULL,
	`fileKey` varchar(512) NOT NULL,
	`fileUrl` text NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`mimeType` varchar(120) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `project_photos_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `users` MODIFY COLUMN `role` varchar(16) NOT NULL DEFAULT 'user';