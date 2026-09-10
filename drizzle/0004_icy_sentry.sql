CREATE TABLE `photo_upload_chunks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`uploadId` varchar(96) NOT NULL,
	`chunkIndex` int NOT NULL,
	`fileKey` varchar(512) NOT NULL,
	`byteSize` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `photo_upload_chunks_id` PRIMARY KEY(`id`),
	CONSTRAINT `photo_upload_chunks_upload_chunk` UNIQUE(`uploadId`,`chunkIndex`)
);
--> statement-breakpoint
CREATE TABLE `photo_upload_sessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`uploadId` varchar(96) NOT NULL,
	`projectPublicId` varchar(64) NOT NULL,
	`fileName` varchar(255) NOT NULL,
	`mimeType` varchar(120) NOT NULL,
	`totalChunks` int NOT NULL,
	`receivedChunks` int NOT NULL DEFAULT 0,
	`status` varchar(24) NOT NULL DEFAULT 'uploading',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `photo_upload_sessions_id` PRIMARY KEY(`id`),
	CONSTRAINT `photo_upload_sessions_uploadId_unique` UNIQUE(`uploadId`)
);
--> statement-breakpoint
CREATE TABLE `quotation_revisions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`projectPublicId` varchar(64) NOT NULL,
	`revisionNumber` int NOT NULL,
	`snapshotJson` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `quotation_revisions_id` PRIMARY KEY(`id`),
	CONSTRAINT `quotation_revisions_project_revision` UNIQUE(`projectPublicId`,`revisionNumber`)
);
--> statement-breakpoint
CREATE TABLE `tax_regions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`region` varchar(80) NOT NULL,
	`taxRate` int NOT NULL DEFAULT 0,
	`currency` varchar(8) NOT NULL DEFAULT 'IDR',
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `tax_regions_id` PRIMARY KEY(`id`),
	CONSTRAINT `tax_regions_region_unique` UNIQUE(`region`)
);
--> statement-breakpoint
ALTER TABLE `paint_product_prices` ADD CONSTRAINT `paint_product_prices_product_region` UNIQUE(`productId`,`region`);