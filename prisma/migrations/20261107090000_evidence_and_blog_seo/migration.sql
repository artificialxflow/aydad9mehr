-- بخش ۴: صندوق مدرک شخصی + فیلدهای SEO بلاگ (additive)

CREATE TABLE IF NOT EXISTS "UserEvidence" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "mimeType" TEXT,
    "fileUrl" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "UserEvidence_pkey" PRIMARY KEY ("id")
);

CREATE INDEX IF NOT EXISTS "UserEvidence_userId_idx" ON "UserEvidence"("userId");
CREATE INDEX IF NOT EXISTS "UserEvidence_createdAt_idx" ON "UserEvidence"("createdAt");

DO $$ BEGIN
  ALTER TABLE "UserEvidence"
    ADD CONSTRAINT "UserEvidence_userId_fkey"
    FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
EXCEPTION WHEN duplicate_object THEN NULL;
END $$;

ALTER TABLE "Post" ADD COLUMN IF NOT EXISTS "metaTitle" TEXT;
ALTER TABLE "Post" ADD COLUMN IF NOT EXISTS "metaDescription" TEXT;
