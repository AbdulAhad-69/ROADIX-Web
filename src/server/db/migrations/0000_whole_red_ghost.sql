CREATE TYPE "public"."assignment_status" AS ENUM('offered', 'accepted', 'declined', 'reassigned', 'expired');--> statement-breakpoint
CREATE TYPE "public"."mechanic_verification_status" AS ENUM('pending', 'verified', 'rejected');--> statement-breakpoint
CREATE TYPE "public"."quote_item_type" AS ENUM('labor', 'part', 'fee');--> statement-breakpoint
CREATE TYPE "public"."quote_status" AS ENUM('active', 'superseded', 'approved', 'revision_requested');--> statement-breakpoint
CREATE TYPE "public"."request_status" AS ENUM('requested', 'assigned', 'en_route', 'arrived', 'diagnosing', 'quote_pending', 'quote_approved', 'servicing', 'completed', 'cancelled', 'escalated_towing');--> statement-breakpoint
CREATE TYPE "public"."settlement_method" AS ENUM('cash', 'sslcommerz', 'aamarpay');--> statement-breakpoint
CREATE TYPE "public"."settlement_status" AS ENUM('pending', 'paid', 'failed', 'refunded');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('motorist', 'mechanic', 'admin');--> statement-breakpoint
CREATE TYPE "public"."vehicle_type" AS ENUM('passenger_car', 'motorcycle', 'light_commercial_vehicle');--> statement-breakpoint
CREATE TABLE "accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "mechanic_profiles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"workshop_name" text NOT NULL,
	"workshop_photo_url" text,
	"workshop_photo_public_id" text,
	"service_area" text,
	"vehicle_specializations" "vehicle_type"[] DEFAULT '{}'::vehicle_type[] NOT NULL,
	"service_category_ids" text[] DEFAULT '{}'::text[] NOT NULL,
	"verification_status" "mechanic_verification_status" DEFAULT 'pending' NOT NULL,
	"is_online" boolean DEFAULT false NOT NULL,
	"reviewed_by" text,
	"reviewed_at" timestamp with time zone,
	"rejection_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "mechanic_profiles_user_id_unique" UNIQUE("user_id"),
	CONSTRAINT "chk_mechanic_online_requires_verified" CHECK (not "mechanic_profiles"."is_online" or "mechanic_profiles"."verification_status" = 'verified')
);
--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"token" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "sessions_token_unique" UNIQUE("token")
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"email_verified" boolean DEFAULT false NOT NULL,
	"image" text,
	"image_public_id" text,
	"phone" text,
	"role" "user_role" DEFAULT 'motorist' NOT NULL,
	"requested_role" "user_role" DEFAULT 'motorist' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_unique" UNIQUE("email"),
	CONSTRAINT "chk_users_requested_role_non_admin" CHECK ("users"."requested_role" in ('motorist', 'mechanic'))
);
--> statement-breakpoint
CREATE TABLE "verifications" (
	"id" text PRIMARY KEY NOT NULL,
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "service_categories" (
	"id" text PRIMARY KEY NOT NULL,
	"label" text NOT NULL,
	"description" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "vehicles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"owner_id" text NOT NULL,
	"vehicle_type" "vehicle_type" NOT NULL,
	"make" text NOT NULL,
	"model" text NOT NULL,
	"year" integer,
	"license_plate" text NOT NULL,
	"color" text,
	"is_primary" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chk_vehicles_year_range" CHECK ("vehicles"."year" is null or ("vehicles"."year" >= 1950 and "vehicles"."year" <= 2100))
);
--> statement-breakpoint
CREATE TABLE "request_assignments" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"mechanic_id" text NOT NULL,
	"status" "assignment_status" NOT NULL,
	"assigned_by" text,
	"reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"responded_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "request_photos" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"uploaded_by" text NOT NULL,
	"cloudinary_public_id" text NOT NULL,
	"secure_url" text NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "service_requests" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"motorist_id" text NOT NULL,
	"vehicle_id" uuid,
	"assigned_mechanic_id" text,
	"category_id" text NOT NULL,
	"vehicle_type" "vehicle_type" NOT NULL,
	"status" "request_status" DEFAULT 'requested' NOT NULL,
	"location_description" text NOT NULL,
	"landmark_notes" text,
	"issue_notes" text,
	"latitude" double precision,
	"longitude" double precision,
	"cancellation_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"completed_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	CONSTRAINT "chk_request_not_self_assigned" CHECK ("service_requests"."assigned_mechanic_id" is null or "service_requests"."assigned_mechanic_id" <> "service_requests"."motorist_id"),
	CONSTRAINT "chk_request_lat_bounds" CHECK ("service_requests"."latitude" is null or ("service_requests"."latitude" >= -90 and "service_requests"."latitude" <= 90)),
	CONSTRAINT "chk_request_lng_bounds" CHECK ("service_requests"."longitude" is null or ("service_requests"."longitude" >= -180 and "service_requests"."longitude" <= 180))
);
--> statement-breakpoint
CREATE TABLE "diagnostic_quotes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"mechanic_id" text NOT NULL,
	"version" integer NOT NULL,
	"status" "quote_status" DEFAULT 'active' NOT NULL,
	"currency" text DEFAULT 'BDT' NOT NULL,
	"labor_total" numeric(10, 2) NOT NULL,
	"parts_total" numeric(10, 2) NOT NULL,
	"service_fee" numeric(10, 2) DEFAULT '0.00' NOT NULL,
	"total_amount" numeric(10, 2) NOT NULL,
	"mechanic_notes" text,
	"revision_note" text,
	"approved_by" text,
	"approved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "uq_diagnostic_quotes_request_version" UNIQUE("request_id","version"),
	CONSTRAINT "chk_quote_version_positive" CHECK ("diagnostic_quotes"."version" >= 1),
	CONSTRAINT "chk_quote_non_negative" CHECK ("diagnostic_quotes"."labor_total" >= 0 and "diagnostic_quotes"."parts_total" >= 0 and "diagnostic_quotes"."service_fee" >= 0),
	CONSTRAINT "chk_quote_exact_total" CHECK ("diagnostic_quotes"."total_amount" = "diagnostic_quotes"."labor_total" + "diagnostic_quotes"."parts_total" + "diagnostic_quotes"."service_fee" and "diagnostic_quotes"."total_amount" > 0)
);
--> statement-breakpoint
CREATE TABLE "quote_line_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"quote_id" uuid NOT NULL,
	"item_type" "quote_item_type" NOT NULL,
	"description" text NOT NULL,
	"quantity" integer DEFAULT 1 NOT NULL,
	"unit_price" numeric(10, 2) NOT NULL,
	"line_total" numeric(10, 2) NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "chk_line_item_qty_positive" CHECK ("quote_line_items"."quantity" >= 1),
	CONSTRAINT "chk_line_item_unit_price_non_neg" CHECK ("quote_line_items"."unit_price" >= 0),
	CONSTRAINT "chk_line_item_total_exact" CHECK ("quote_line_items"."line_total" = ("quote_line_items"."quantity" * "quote_line_items"."unit_price"))
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"motorist_id" text NOT NULL,
	"mechanic_id" text NOT NULL,
	"rating" integer NOT NULL,
	"comment" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reviews_request_id_unique" UNIQUE("request_id"),
	CONSTRAINT "chk_review_rating_bounds" CHECK ("reviews"."rating" >= 1 and "reviews"."rating" <= 5)
);
--> statement-breakpoint
CREATE TABLE "settlements" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"request_id" uuid NOT NULL,
	"quote_id" uuid NOT NULL,
	"method" "settlement_method" DEFAULT 'cash' NOT NULL,
	"status" "settlement_status" DEFAULT 'pending' NOT NULL,
	"amount" numeric(10, 2) NOT NULL,
	"currency" text DEFAULT 'BDT' NOT NULL,
	"recorded_by" text,
	"provider_transaction_id" text,
	"gateway_metadata" jsonb,
	"paid_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "settlements_request_id_unique" UNIQUE("request_id"),
	CONSTRAINT "chk_settlement_amount_positive" CHECK ("settlements"."amount" > 0)
);
--> statement-breakpoint
CREATE TABLE "admin_audit_logs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"actor_id" text NOT NULL,
	"action" text NOT NULL,
	"target_type" text NOT NULL,
	"target_id" text,
	"reason" text,
	"metadata" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"recipient_id" text NOT NULL,
	"request_id" uuid,
	"kind" text NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"is_read" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "accounts" ADD CONSTRAINT "accounts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mechanic_profiles" ADD CONSTRAINT "mechanic_profiles_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "mechanic_profiles" ADD CONSTRAINT "mechanic_profiles_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "vehicles" ADD CONSTRAINT "vehicles_owner_id_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_assignments" ADD CONSTRAINT "request_assignments_request_id_service_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."service_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_assignments" ADD CONSTRAINT "request_assignments_mechanic_id_users_id_fk" FOREIGN KEY ("mechanic_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_assignments" ADD CONSTRAINT "request_assignments_assigned_by_users_id_fk" FOREIGN KEY ("assigned_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_photos" ADD CONSTRAINT "request_photos_request_id_service_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."service_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "request_photos" ADD CONSTRAINT "request_photos_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_requests" ADD CONSTRAINT "service_requests_motorist_id_users_id_fk" FOREIGN KEY ("motorist_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_requests" ADD CONSTRAINT "service_requests_vehicle_id_vehicles_id_fk" FOREIGN KEY ("vehicle_id") REFERENCES "public"."vehicles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_requests" ADD CONSTRAINT "service_requests_assigned_mechanic_id_users_id_fk" FOREIGN KEY ("assigned_mechanic_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "service_requests" ADD CONSTRAINT "service_requests_category_id_service_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."service_categories"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diagnostic_quotes" ADD CONSTRAINT "diagnostic_quotes_request_id_service_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."service_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diagnostic_quotes" ADD CONSTRAINT "diagnostic_quotes_mechanic_id_users_id_fk" FOREIGN KEY ("mechanic_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "diagnostic_quotes" ADD CONSTRAINT "diagnostic_quotes_approved_by_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quote_line_items" ADD CONSTRAINT "quote_line_items_quote_id_diagnostic_quotes_id_fk" FOREIGN KEY ("quote_id") REFERENCES "public"."diagnostic_quotes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_request_id_service_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."service_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_motorist_id_users_id_fk" FOREIGN KEY ("motorist_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_mechanic_id_users_id_fk" FOREIGN KEY ("mechanic_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settlements" ADD CONSTRAINT "settlements_request_id_service_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."service_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settlements" ADD CONSTRAINT "settlements_quote_id_diagnostic_quotes_id_fk" FOREIGN KEY ("quote_id") REFERENCES "public"."diagnostic_quotes"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "settlements" ADD CONSTRAINT "settlements_recorded_by_users_id_fk" FOREIGN KEY ("recorded_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_audit_logs" ADD CONSTRAINT "admin_audit_logs_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE restrict ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_recipient_id_users_id_fk" FOREIGN KEY ("recipient_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notifications" ADD CONSTRAINT "notifications_request_id_service_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."service_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "idx_accounts_user_id" ON "accounts" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_mechanic_profiles_verification" ON "mechanic_profiles" USING btree ("verification_status");--> statement-breakpoint
CREATE INDEX "idx_mechanic_profiles_online_verified" ON "mechanic_profiles" USING btree ("is_online","verification_status");--> statement-breakpoint
CREATE INDEX "idx_sessions_user_id" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "idx_users_role" ON "users" USING btree ("role");--> statement-breakpoint
CREATE INDEX "idx_verifications_identifier" ON "verifications" USING btree ("identifier");--> statement-breakpoint
CREATE INDEX "idx_vehicles_owner_created" ON "vehicles" USING btree ("owner_id","created_at" desc);--> statement-breakpoint
CREATE UNIQUE INDEX "uidx_vehicles_one_primary_per_owner" ON "vehicles" USING btree ("owner_id") WHERE "vehicles"."is_primary" = true;--> statement-breakpoint
CREATE INDEX "idx_request_assignments_request" ON "request_assignments" USING btree ("request_id","created_at" desc);--> statement-breakpoint
CREATE INDEX "idx_request_assignments_mechanic" ON "request_assignments" USING btree ("mechanic_id","status");--> statement-breakpoint
CREATE INDEX "idx_request_photos_request_sort" ON "request_photos" USING btree ("request_id","sort_order");--> statement-breakpoint
CREATE INDEX "idx_service_requests_motorist" ON "service_requests" USING btree ("motorist_id","created_at" desc);--> statement-breakpoint
CREATE INDEX "idx_service_requests_mechanic_status" ON "service_requests" USING btree ("assigned_mechanic_id","status");--> statement-breakpoint
CREATE INDEX "idx_service_requests_status_created" ON "service_requests" USING btree ("status","created_at" desc);--> statement-breakpoint
CREATE INDEX "idx_service_requests_category" ON "service_requests" USING btree ("category_id");--> statement-breakpoint
CREATE UNIQUE INDEX "uidx_diagnostic_quotes_one_active" ON "diagnostic_quotes" USING btree ("request_id") WHERE "diagnostic_quotes"."status" = 'active';--> statement-breakpoint
CREATE INDEX "idx_diagnostic_quotes_request_version" ON "diagnostic_quotes" USING btree ("request_id","version" desc);--> statement-breakpoint
CREATE INDEX "idx_quote_line_items_quote_sort" ON "quote_line_items" USING btree ("quote_id","sort_order");--> statement-breakpoint
CREATE INDEX "idx_reviews_mechanic_created" ON "reviews" USING btree ("mechanic_id","created_at" desc);--> statement-breakpoint
CREATE INDEX "idx_settlements_status_created" ON "settlements" USING btree ("status","created_at" desc);--> statement-breakpoint
CREATE INDEX "idx_admin_audit_actor_created" ON "admin_audit_logs" USING btree ("actor_id","created_at" desc);--> statement-breakpoint
CREATE INDEX "idx_admin_audit_target_created" ON "admin_audit_logs" USING btree ("target_type","target_id","created_at" desc);--> statement-breakpoint
CREATE INDEX "idx_notifications_recipient_unread" ON "notifications" USING btree ("recipient_id","is_read","created_at" desc);