/*
  Warnings:

  - You are about to alter the column `sub_category` on the `products` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(5))` to `Enum(EnumId(3))`.

*/
-- AlterTable
ALTER TABLE `products` MODIFY `sub_category` ENUM('sneakers', 'formal', 'loafers', 'boots', 'running', 'training', 'heels', 'ballet', 'slipons', 'school', 'velcro', 'football', 'cricket', 'tennis', 'waterproof', 'safety', 'orthopedic', 'other') NULL DEFAULT 'other';
