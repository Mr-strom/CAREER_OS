CREATE TABLE `achievements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('hackathon_win','hackathon_participation','certificate','project','leadership','other') NOT NULL,
	`title` varchar(240) NOT NULL,
	`organization` varchar(240),
	`achievedAt` timestamp,
	`description` text,
	`impact` text,
	`skillsJson` text NOT NULL,
	`credentialUrl` varchar(500),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `achievements_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `aiDrafts` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`applicationId` int,
	`kind` enum('email','cover_letter','resume') NOT NULL,
	`company` varchar(160) NOT NULL,
	`role` varchar(160) NOT NULL,
	`subject` varchar(300),
	`content` text NOT NULL,
	`status` enum('draft','reviewed','archived') NOT NULL DEFAULT 'draft',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `aiDrafts_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `careerAssets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`achievementId` int,
	`fileName` varchar(255) NOT NULL,
	`contentType` varchar(120) NOT NULL,
	`sizeBytes` int NOT NULL,
	`storageKey` varchar(512) NOT NULL,
	`storageUrl` varchar(700) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `careerAssets_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `careerProfiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`fullName` varchar(160) NOT NULL,
	`email` varchar(320) NOT NULL,
	`phone` varchar(40),
	`location` varchar(160),
	`headline` varchar(240),
	`education` text,
	`summary` text,
	`githubUrl` varchar(500),
	`linkedinUrl` varchar(500),
	`skillsJson` text NOT NULL,
	`projectsJson` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `careerProfiles_id` PRIMARY KEY(`id`),
	CONSTRAINT `careerProfiles_userId_unique` UNIQUE(`userId`)
);
--> statement-breakpoint
CREATE TABLE `careerTasks` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`milestoneId` int,
	`title` varchar(240) NOT NULL,
	`description` text,
	`priority` enum('low','medium','high') NOT NULL DEFAULT 'medium',
	`status` enum('todo','in_progress','complete') NOT NULL DEFAULT 'todo',
	`dueDate` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `careerTasks_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `jobApplications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`company` varchar(160) NOT NULL,
	`role` varchar(160) NOT NULL,
	`location` varchar(160),
	`status` enum('applied','test','interview','offer','rejected') NOT NULL DEFAULT 'applied',
	`deadline` timestamp,
	`notes` text,
	`websiteUrl` varchar(500),
	`contactName` varchar(160),
	`contactEmail` varchar(320),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `jobApplications_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `resumeVersions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(240) NOT NULL,
	`targetCompany` varchar(160),
	`targetRole` varchar(160),
	`summary` text,
	`contentJson` text NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `resumeVersions_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `roadmapMilestones` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`title` varchar(240) NOT NULL,
	`description` text,
	`category` varchar(64) NOT NULL,
	`status` enum('not_started','in_progress','complete') NOT NULL DEFAULT 'not_started',
	`progress` int NOT NULL DEFAULT 0,
	`targetDate` timestamp,
	`sortOrder` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `roadmapMilestones_id` PRIMARY KEY(`id`)
);
