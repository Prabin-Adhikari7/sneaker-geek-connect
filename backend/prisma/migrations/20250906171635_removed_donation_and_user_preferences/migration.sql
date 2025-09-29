/*
  Warnings:

  - You are about to drop the `donation_causes` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `donations` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `user_preferences` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE `donations` DROP FOREIGN KEY `donations_causeId_fkey`;

-- DropForeignKey
ALTER TABLE `donations` DROP FOREIGN KEY `donations_userId_fkey`;

-- DropForeignKey
ALTER TABLE `user_preferences` DROP FOREIGN KEY `user_preferences_userId_fkey`;

-- DropTable
DROP TABLE `donation_causes`;

-- DropTable
DROP TABLE `donations`;

-- DropTable
DROP TABLE `user_preferences`;
