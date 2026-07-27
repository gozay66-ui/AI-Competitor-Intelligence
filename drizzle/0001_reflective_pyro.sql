CREATE TABLE `artistLineupEntries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`competitorId` int NOT NULL,
	`artistName` varchar(256) NOT NULL,
	`artistType` varchar(128),
	`engagementImpact` int DEFAULT 0,
	`visitImpact` int DEFAULT 0,
	`eventDate` varchar(64),
	`notes` text,
	`sourceUrl` varchar(512),
	`sourceType` enum('instagram','gmaps','other') DEFAULT 'instagram',
	`commentQuote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `artistLineupEntries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `competitors` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`name` varchar(256) NOT NULL,
	`instagramUrl` varchar(512),
	`instagramHandle` varchar(128),
	`gmapsUrl` varchar(512),
	`gmapsPlaceName` varchar(256),
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `competitors_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `eventTypeEntries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`competitorId` int NOT NULL,
	`eventName` varchar(256) NOT NULL,
	`eventType` varchar(128) NOT NULL,
	`engagementScore` int DEFAULT 0,
	`visitCount` int DEFAULT 0,
	`notes` text,
	`sourceUrl` varchar(512),
	`sourceType` enum('instagram','gmaps','other') DEFAULT 'instagram',
	`commentQuote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `eventTypeEntries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `peakHoursEntries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`competitorId` int NOT NULL,
	`dayOfWeek` varchar(32),
	`timeSlot` varchar(64),
	`trafficLevel` enum('low','medium','high','very_high') DEFAULT 'medium',
	`notes` text,
	`sourceUrl` varchar(512),
	`sourceType` enum('instagram','gmaps','other') DEFAULT 'instagram',
	`commentQuote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `peakHoursEntries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `targetMarketEntries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`competitorId` int NOT NULL,
	`ageRange` varchar(64),
	`genderSplit` varchar(128),
	`interests` varchar(512),
	`demographicNote` text,
	`sourceUrl` varchar(512),
	`sourceType` enum('instagram','gmaps','other') DEFAULT 'instagram',
	`commentQuote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `targetMarketEntries_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `topSalesEntries` (
	`id` int AUTO_INCREMENT NOT NULL,
	`competitorId` int NOT NULL,
	`periodName` varchar(256) NOT NULL,
	`eventType` varchar(128),
	`revenue` varchar(128),
	`ticketSales` varchar(128),
	`performanceMetric` text,
	`notes` text,
	`sourceUrl` varchar(512),
	`sourceType` enum('instagram','gmaps','other') DEFAULT 'instagram',
	`commentQuote` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `topSalesEntries_id` PRIMARY KEY(`id`)
);
