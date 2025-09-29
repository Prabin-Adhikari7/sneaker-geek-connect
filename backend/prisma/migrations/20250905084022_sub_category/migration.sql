-- AlterTable
ALTER TABLE `products` MODIFY `sub_category` ENUM('sneakers', 'formal', 'loafers', 'boots', 'running', 'training', 'heels', 'ballet', 'slipons', 'school', 'velcro', 'football', 'cricket', 'tennis', 'waterproof', 'safety', 'orthopedic', 'null') NULL DEFAULT 'null';
