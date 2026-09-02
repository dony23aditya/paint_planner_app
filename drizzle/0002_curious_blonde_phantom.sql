CREATE TABLE `paint_product_prices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`productId` varchar(80) NOT NULL,
	`region` varchar(80) NOT NULL,
	`pricePerLitre` int NOT NULL,
	`currency` varchar(8) NOT NULL DEFAULT 'IDR',
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `paint_product_prices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `paint_products` (
	`id` int AUTO_INCREMENT NOT NULL,
	`productId` varchar(80) NOT NULL,
	`name` varchar(160) NOT NULL,
	`type` varchar(64) NOT NULL,
	`coverage` int NOT NULL,
	`sizes` text NOT NULL,
	`active` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `paint_products_id` PRIMARY KEY(`id`),
	CONSTRAINT `paint_products_productId_unique` UNIQUE(`productId`)
);
--> statement-breakpoint
ALTER TABLE `project_photos` ADD `targetSurface` varchar(32) DEFAULT 'wall' NOT NULL;--> statement-breakpoint
ALTER TABLE `project_photos` ADD `maskJson` text;--> statement-breakpoint
ALTER TABLE `project_photos` ADD `maskConfidence` int;