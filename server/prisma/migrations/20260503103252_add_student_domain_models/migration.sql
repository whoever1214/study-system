-- CreateTable
CREATE TABLE "student_tasks" (
    "id" BIGSERIAL NOT NULL,
    "title" VARCHAR(200) NOT NULL,
    "subject" VARCHAR(50) NOT NULL,
    "category" VARCHAR(50) NOT NULL,
    "status" VARCHAR(50) NOT NULL DEFAULT '待完成',
    "publish_time" TIMESTAMP(3) NOT NULL,
    "detail" JSONB,
    "summary" TEXT,
    "latest_submission" JSONB,
    "execution_history" JSONB[],
    "student_id" BIGINT,
    "teacher_id" BIGINT,
    "source_type" VARCHAR(50),
    "source_id" BIGINT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_tasks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_error_records" (
    "id" BIGSERIAL NOT NULL,
    "student_id" BIGINT,
    "report_id" BIGINT,
    "question_id" BIGINT,
    "subject" VARCHAR(50) NOT NULL,
    "sourceType" VARCHAR(50) NOT NULL,
    "sourceName" VARCHAR(200),
    "questionTitle" VARCHAR(200) NOT NULL,
    "knowledgePoint" VARCHAR(200),
    "wrong_time" VARCHAR(20),
    "masteryStatus" VARCHAR(50) NOT NULL DEFAULT '需复盘',
    "suggestion" TEXT,
    "latest_submission" JSONB,
    "retry_history" JSONB[],
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_error_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_reports" (
    "id" BIGSERIAL NOT NULL,
    "student_id" BIGINT,
    "exam_name" VARCHAR(200) NOT NULL,
    "subject" VARCHAR(50) NOT NULL,
    "exam_time" TIMESTAMP(3) NOT NULL,
    "total_score" INTEGER NOT NULL,
    "score" INTEGER NOT NULL,
    "rank" INTEGER,
    "total_count" INTEGER,
    "detail" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_reports_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "student_tasks_student_id_idx" ON "student_tasks"("student_id");

-- CreateIndex
CREATE INDEX "student_tasks_status_idx" ON "student_tasks"("status");

-- CreateIndex
CREATE INDEX "student_error_records_student_id_idx" ON "student_error_records"("student_id");

-- CreateIndex
CREATE INDEX "student_error_records_masteryStatus_idx" ON "student_error_records"("masteryStatus");

-- CreateIndex
CREATE INDEX "student_reports_student_id_idx" ON "student_reports"("student_id");
