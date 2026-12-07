-- CreateEnum
CREATE TYPE "media_storage_provider" AS ENUM ('CLOUDFLARE_R2');

-- AlterTable
ALTER TABLE "media_asset" ADD COLUMN     "storageProvider" "media_storage_provider" NOT NULL DEFAULT 'CLOUDFLARE_R2';
