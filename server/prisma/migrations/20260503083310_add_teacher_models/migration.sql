-- CreateTable
CREATE TABLE "exams" (
    "id" BIGSERIAL NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "category" VARCHAR(50) NOT NULL,
    "subject" VARCHAR(50) NOT NULL,
    "class_name" VARCHAR(100) NOT NULL,
    "exam_time" TIMESTAMP(3) NOT NULL,
    "status" VARCHAR(50) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "exams_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "papers" (
    "id" BIGSERIAL NOT NULL,
    "exam_id" BIGINT NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "total_score" INTEGER NOT NULL,

    CONSTRAINT "papers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "questions" (
    "id" BIGSERIAL NOT NULL,
    "paper_id" BIGINT NOT NULL,
    "no" INTEGER NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "topic" VARCHAR(200) NOT NULL,
    "score" INTEGER NOT NULL,

    CONSTRAINT "questions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "homeworks" (
    "id" BIGSERIAL NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "grade" VARCHAR(50) NOT NULL,
    "creator" VARCHAR(100) NOT NULL,
    "subject" VARCHAR(50) NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "status" VARCHAR(50) NOT NULL,
    "publish_time" TIMESTAMP(3) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "homeworks_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "practices" (
    "id" BIGSERIAL NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "publish_time" TIMESTAMP(3) NOT NULL,
    "submit_count" INTEGER NOT NULL,
    "total_count" INTEGER NOT NULL,
    "completion" INTEGER NOT NULL,

    CONSTRAINT "practices_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "school_papers" (
    "id" BIGSERIAL NOT NULL,
    "name" VARCHAR(200) NOT NULL,
    "publish_time" TIMESTAMP(3) NOT NULL,
    "submit_count" INTEGER NOT NULL,
    "total_count" INTEGER NOT NULL,
    "completion" INTEGER NOT NULL,

    CONSTRAINT "school_papers_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "papers" ADD CONSTRAINT "papers_exam_id_fkey" FOREIGN KEY ("exam_id") REFERENCES "exams"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "questions" ADD CONSTRAINT "questions_paper_id_fkey" FOREIGN KEY ("paper_id") REFERENCES "papers"("id") ON DELETE CASCADE ON UPDATE CASCADE;
