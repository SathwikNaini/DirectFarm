-- CreateTable
CREATE TABLE `bulk_rfqs` (
    `id` VARCHAR(191) NOT NULL,
    `businessId` VARCHAR(191) NOT NULL,
    `categoryId` VARCHAR(191) NULL,
    `productId` VARCHAR(191) NULL,
    `commodityName` VARCHAR(160) NOT NULL,
    `requiredQuantityKg` DECIMAL(12, 2) NOT NULL,
    `targetPricePerKg` DECIMAL(10, 2) NULL,
    `preferredDistrict` VARCHAR(100) NULL,
    `deliveryDistrict` VARCHAR(100) NOT NULL,
    `expectedDeliveryDate` DATETIME(3) NULL,
    `notes` VARCHAR(500) NULL,
    `status` ENUM('OPEN', 'QUOTED', 'ACCEPTED', 'CLOSED', 'CANCELLED') NOT NULL DEFAULT 'OPEN',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `bulk_rfqs_businessId_createdAt_idx`(`businessId`, `createdAt`),
    INDEX `bulk_rfqs_status_createdAt_idx`(`status`, `createdAt`),
    INDEX `bulk_rfqs_categoryId_idx`(`categoryId`),
    INDEX `bulk_rfqs_productId_idx`(`productId`),
    INDEX `bulk_rfqs_preferredDistrict_status_idx`(`preferredDistrict`, `status`),
    INDEX `bulk_rfqs_deliveryDistrict_idx`(`deliveryDistrict`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `rfq_quotations` (
    `id` VARCHAR(191) NOT NULL,
    `rfqId` VARCHAR(191) NOT NULL,
    `farmerId` VARCHAR(191) NOT NULL,
    `offeredPricePerKg` DECIMAL(10, 2) NOT NULL,
    `offeredQuantityKg` DECIMAL(12, 2) NOT NULL,
    `deliveryWindow` VARCHAR(120) NULL,
    `notes` VARCHAR(500) NULL,
    `status` ENUM('SUBMITTED', 'ACCEPTED', 'REJECTED', 'WITHDRAWN') NOT NULL DEFAULT 'SUBMITTED',
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `rfq_quotations_rfqId_status_idx`(`rfqId`, `status`),
    INDEX `rfq_quotations_farmerId_status_createdAt_idx`(`farmerId`, `status`, `createdAt`),
    UNIQUE INDEX `rfq_quotations_rfqId_farmerId_key`(`rfqId`, `farmerId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `bulk_rfqs` ADD CONSTRAINT `bulk_rfqs_businessId_fkey` FOREIGN KEY (`businessId`) REFERENCES `business_profiles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bulk_rfqs` ADD CONSTRAINT `bulk_rfqs_categoryId_fkey` FOREIGN KEY (`categoryId`) REFERENCES `categories`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `bulk_rfqs` ADD CONSTRAINT `bulk_rfqs_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `products`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rfq_quotations` ADD CONSTRAINT `rfq_quotations_rfqId_fkey` FOREIGN KEY (`rfqId`) REFERENCES `bulk_rfqs`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `rfq_quotations` ADD CONSTRAINT `rfq_quotations_farmerId_fkey` FOREIGN KEY (`farmerId`) REFERENCES `farmer_profiles`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
