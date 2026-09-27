-- CreateTable
CREATE TABLE "UserProgress" (
    "userId" TEXT NOT NULL PRIMARY KEY,
    "lessonId" TEXT NOT NULL,
    "stepIndex" INTEGER NOT NULL,
    "clearedStepKeys" TEXT NOT NULL DEFAULT '[]',
    "updatedAt" DATETIME NOT NULL
);
