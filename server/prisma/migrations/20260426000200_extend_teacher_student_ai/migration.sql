-- CreateTable
CREATE TABLE "teacher_resources" (
    "id" BIGSERIAL NOT NULL,
    "key" VARCHAR(100) NOT NULL,
    "data" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "teacher_resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "student_resources" (
    "id" BIGSERIAL NOT NULL,
    "key" VARCHAR(100) NOT NULL,
    "data" JSONB NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "student_resources_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "feedback_records" (
    "id" BIGSERIAL NOT NULL,
    "user_id" BIGINT,
    "type" VARCHAR(50) NOT NULL,
    "content" TEXT NOT NULL,
    "contact" VARCHAR(191),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "feedback_records_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_credentials" (
    "id" VARCHAR(64) NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "provider" VARCHAR(50) NOT NULL,
    "modalities" TEXT[],
    "api_key_encrypted" TEXT,
    "base_url" VARCHAR(255),
    "endpoint" VARCHAR(255),
    "api_version" VARCHAR(100),
    "endpoint_llm" VARCHAR(255),
    "endpoint_embedding" VARCHAR(255),
    "endpoint_stt" VARCHAR(255),
    "endpoint_tts" VARCHAR(255),
    "project" VARCHAR(191),
    "location" VARCHAR(191),
    "credentials_path" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_credentials_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_models" (
    "id" VARCHAR(64) NOT NULL,
    "name" VARCHAR(191) NOT NULL,
    "provider" VARCHAR(50) NOT NULL,
    "type" VARCHAR(50) NOT NULL,
    "credential_id" VARCHAR(64) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_models_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_prompts" (
    "id" BIGSERIAL NOT NULL,
    "name" VARCHAR(100) NOT NULL,
    "code" VARCHAR(100) NOT NULL,
    "scenario" VARCHAR(100) NOT NULL,
    "content" TEXT NOT NULL,
    "status" VARCHAR(50) NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_prompts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_bindings" (
    "id" BIGSERIAL NOT NULL,
    "scenario" VARCHAR(100) NOT NULL,
    "prompt_id" BIGINT NOT NULL,
    "credential_id" VARCHAR(64) NOT NULL,
    "model" VARCHAR(191) NOT NULL,
    "status" VARCHAR(50) NOT NULL,
    "remark" VARCHAR(255),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ai_bindings_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ai_usage_logs" (
    "id" BIGSERIAL NOT NULL,
    "credential_id" VARCHAR(64),
    "credential_name" VARCHAR(100),
    "provider" VARCHAR(50) NOT NULL,
    "provider_name" VARCHAR(100) NOT NULL,
    "model" VARCHAR(191) NOT NULL,
    "scenario" VARCHAR(100) NOT NULL,
    "prompt_id" BIGINT,
    "status" VARCHAR(50) NOT NULL,
    "latency" INTEGER NOT NULL DEFAULT 0,
    "prompt_tokens" INTEGER NOT NULL DEFAULT 0,
    "completion_tokens" INTEGER NOT NULL DEFAULT 0,
    "total_tokens" INTEGER NOT NULL DEFAULT 0,
    "cost" DECIMAL(12,2) NOT NULL DEFAULT 0,
    "request_preview" TEXT,
    "response_preview" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_usage_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "teacher_resources_key_key" ON "teacher_resources"("key");

-- CreateIndex
CREATE UNIQUE INDEX "student_resources_key_key" ON "student_resources"("key");

-- CreateIndex
CREATE INDEX "feedback_records_user_id_idx" ON "feedback_records"("user_id");

-- CreateIndex
CREATE INDEX "ai_credentials_provider_idx" ON "ai_credentials"("provider");

-- CreateIndex
CREATE INDEX "ai_models_provider_idx" ON "ai_models"("provider");

-- CreateIndex
CREATE UNIQUE INDEX "ai_models_credential_id_name_type_key" ON "ai_models"("credential_id", "name", "type");

-- CreateIndex
CREATE UNIQUE INDEX "ai_prompts_code_key" ON "ai_prompts"("code");

-- CreateIndex
CREATE INDEX "ai_prompts_status_idx" ON "ai_prompts"("status");

-- CreateIndex
CREATE INDEX "ai_bindings_status_idx" ON "ai_bindings"("status");

-- CreateIndex
CREATE INDEX "ai_bindings_scenario_idx" ON "ai_bindings"("scenario");

-- CreateIndex
CREATE INDEX "ai_usage_logs_credential_id_idx" ON "ai_usage_logs"("credential_id");

-- CreateIndex
CREATE INDEX "ai_usage_logs_status_idx" ON "ai_usage_logs"("status");

-- CreateIndex
CREATE INDEX "ai_usage_logs_created_at_idx" ON "ai_usage_logs"("created_at");

-- AddForeignKey
ALTER TABLE "feedback_records" ADD CONSTRAINT "feedback_records_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_models" ADD CONSTRAINT "ai_models_credential_id_fkey" FOREIGN KEY ("credential_id") REFERENCES "ai_credentials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_bindings" ADD CONSTRAINT "ai_bindings_prompt_id_fkey" FOREIGN KEY ("prompt_id") REFERENCES "ai_prompts"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_bindings" ADD CONSTRAINT "ai_bindings_credential_id_fkey" FOREIGN KEY ("credential_id") REFERENCES "ai_credentials"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_usage_logs" ADD CONSTRAINT "ai_usage_logs_credential_id_fkey" FOREIGN KEY ("credential_id") REFERENCES "ai_credentials"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ai_usage_logs" ADD CONSTRAINT "ai_usage_logs_prompt_id_fkey" FOREIGN KEY ("prompt_id") REFERENCES "ai_prompts"("id") ON DELETE SET NULL ON UPDATE CASCADE;
