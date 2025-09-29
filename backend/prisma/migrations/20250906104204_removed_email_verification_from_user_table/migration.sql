/*
  Warnings:

  - You are about to drop the column `email_verification_expire` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `email_verification_token` on the `users` table. All the data in the column will be lost.
  - You are about to drop the column `is_email_verified` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `donation_causes` MODIFY `currency` VARCHAR(3) NOT NULL DEFAULT 'NPR';

-- AlterTable
ALTER TABLE `user_preferences` MODIFY `currency` VARCHAR(3) NOT NULL DEFAULT 'NPR';

-- AlterTable
ALTER TABLE `users` DROP COLUMN `email_verification_expire`,
    DROP COLUMN `email_verification_token`,
    DROP COLUMN `is_email_verified`;
