/*
  Warnings:

  - You are about to drop the column `gmail` on the `Message` table. All the data in the column will be lost.
  - Added the required column `email` to the `Message` table without a default value. This is not possible if the table is not empty.

*/
-- DropIndex
DROP INDEX "Message_gmail_idx";

-- AlterTable
ALTER TABLE "Message" DROP COLUMN "gmail",
ADD COLUMN     "email" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Message_email_idx" ON "Message"("email");
