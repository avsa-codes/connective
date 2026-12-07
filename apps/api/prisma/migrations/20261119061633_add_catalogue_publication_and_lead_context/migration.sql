-- CreateEnum
CREATE TYPE "catalogue_publication_status" AS ENUM ('DRAFT', 'PUBLISHED', 'UNPUBLISHED');

-- AlterTable
ALTER TABLE "lead" ADD COLUMN     "catalogueContext" JSONB;

-- AlterTable
ALTER TABLE "product" ADD COLUMN     "draftData" JSONB,
ADD COLUMN     "publicationStatus" "catalogue_publication_status" NOT NULL DEFAULT 'DRAFT';

-- AlterTable
ALTER TABLE "salon_service" ADD COLUMN     "draftData" JSONB,
ADD COLUMN     "publicationStatus" "catalogue_publication_status" NOT NULL DEFAULT 'DRAFT';
