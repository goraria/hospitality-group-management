CREATE TYPE "user_role_enum" AS ENUM('user', 'admin', 'vice', 'master');--> statement-breakpoint
CREATE TYPE "user_status" AS ENUM('active', 'inactive', 'suspended', 'deleted');--> statement-breakpoint
CREATE TABLE "account" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"user_id" uuid NOT NULL,
	"account_id" text NOT NULL,
	"provider_id" text NOT NULL,
	"access_token" text,
	"refresh_token" text,
	"id_token" text,
	"access_token_expires_at" timestamp with time zone,
	"refresh_token_expires_at" timestamp with time zone,
	"scope" text,
	"password" text,
	"sso_session_id" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "external_origin" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"url" text NOT NULL UNIQUE,
	"enabled" boolean DEFAULT true NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "external_origin_https" CHECK ("url" ~ '^https://[^/?#@[:space:]]+$')
);
--> statement-breakpoint
CREATE TABLE "folio_entry" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" uuid NOT NULL,
	"folio_id" uuid NOT NULL,
	"kind" text NOT NULL,
	"amount_minor" bigint NOT NULL,
	"currency" text NOT NULL,
	"business_date" date NOT NULL,
	"posting_key" text NOT NULL,
	"source_type" text NOT NULL,
	"source_id" text NOT NULL,
	"reverses_entry_id" uuid CONSTRAINT "folio_entry_reverse_unique" UNIQUE,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "folio_entry_posting_unique" UNIQUE("folio_id","posting_key"),
	CONSTRAINT "folio_entry_folio_id_unique" UNIQUE("folio_id","id"),
	CONSTRAINT "folio_entry_reverse_check" CHECK ("reverses_entry_id" IS DISTINCT FROM "id")
);
--> statement-breakpoint
CREATE TABLE "folio" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" uuid NOT NULL,
	"reservation_id" uuid NOT NULL,
	"stay_id" uuid,
	"currency" text NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"closed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "folio_property_id_currency_unique" UNIQUE("property_id","id","currency")
);
--> statement-breakpoint
CREATE TABLE "guest" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"sso_organization_id" uuid NOT NULL,
	"user_id" uuid,
	"name" text NOT NULL,
	"email" text,
	"phone" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "guest_organization_id_unique" UNIQUE("sso_organization_id","id"),
	CONSTRAINT "guest_organization_user_unique" UNIQUE("sso_organization_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "housekeeping_task" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" uuid NOT NULL,
	"room_id" uuid NOT NULL,
	"stay_id" uuid,
	"assigned_user_id" uuid,
	"kind" text NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"due_at" timestamp with time zone,
	"completed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "maintenance_ticket" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" uuid NOT NULL,
	"room_id" uuid,
	"room_allocation_id" uuid,
	"assigned_user_id" uuid,
	"severity" text NOT NULL,
	"status" text DEFAULT 'open' NOT NULL,
	"description" text NOT NULL,
	"resolved_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "outbox_delivery" (
	"event_id" uuid,
	"destination" text,
	"attempt_count" integer DEFAULT 0 NOT NULL,
	"next_attempt_at" timestamp with time zone DEFAULT now() NOT NULL,
	"delivered_at" timestamp with time zone,
	CONSTRAINT "outbox_delivery_pkey" PRIMARY KEY("event_id","destination"),
	CONSTRAINT "outbox_delivery_attempt_count_check" CHECK ("attempt_count" >= 0)
);
--> statement-breakpoint
CREATE TABLE "outbox_event" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" uuid NOT NULL,
	"topic" text NOT NULL,
	"aggregate_id" uuid NOT NULL,
	"payload" jsonb NOT NULL,
	"idempotency_key" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "outbox_event_idempotency_unique" UNIQUE("property_id","topic","idempotency_key")
);
--> statement-breakpoint
CREATE TABLE "platform_service" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"environment" text NOT NULL,
	"endpoint" text NOT NULL,
	"name" text NOT NULL,
	"resource_identifier" text NOT NULL,
	"enabled" boolean DEFAULT true NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone,
	CONSTRAINT "platform_service_environment" CHECK ("environment" IN ('local', 'production')),
	CONSTRAINT "platform_service_endpoint" CHECK ("endpoint" ~ '^[a-z][a-z0-9-]{0,63}$' AND "endpoint" <> 'legacy'),
	CONSTRAINT "platform_service_sort_order" CHECK ("sort_order" >= 0)
);
--> statement-breakpoint
CREATE TABLE "proof" (
	"key" text PRIMARY KEY,
	"expires_at" timestamp with time zone NOT NULL
);
--> statement-breakpoint
CREATE TABLE "property_commerce_link" (
	"property_id" uuid NOT NULL,
	"commerce_merchant_id" uuid NOT NULL,
	"commerce_store_id" uuid PRIMARY KEY,
	"is_primary" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "property_media" (
	"property_id" uuid,
	"media_asset_id" uuid,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"alt_text" text,
	CONSTRAINT "property_media_pkey" PRIMARY KEY("property_id","media_asset_id"),
	CONSTRAINT "property_media_sort_order_check" CHECK ("sort_order" >= 0)
);
--> statement-breakpoint
CREATE TABLE "property" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"sso_organization_id" uuid NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"timezone" text NOT NULL,
	"currency" text NOT NULL,
	"check_in_time" time NOT NULL,
	"check_out_time" time NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "property_organization_code_unique" UNIQUE("sso_organization_id","code"),
	CONSTRAINT "property_id_organization_unique" UNIQUE("id","sso_organization_id")
);
--> statement-breakpoint
CREATE TABLE "property_team" (
	"property_id" uuid,
	"sso_team_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "property_team_pkey" PRIMARY KEY("property_id","sso_team_id")
);
--> statement-breakpoint
CREATE TABLE "rate_limit" (
	"id" uuid DEFAULT gen_random_uuid() NOT NULL UNIQUE,
	"key" text PRIMARY KEY,
	"count" integer DEFAULT 0 NOT NULL,
	"last_request" bigint NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rate_plan" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" uuid NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"cancellation_policy" text,
	"meal_plan" text,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "rate_plan_property_id_unique" UNIQUE("property_id","id"),
	CONSTRAINT "rate_plan_property_code_unique" UNIQUE("property_id","code")
);
--> statement-breakpoint
CREATE TABLE "reservation_guest" (
	"property_id" uuid NOT NULL,
	"sso_organization_id" uuid NOT NULL,
	"reservation_room_id" uuid,
	"guest_id" uuid,
	CONSTRAINT "reservation_guest_pkey" PRIMARY KEY("reservation_room_id","guest_id")
);
--> statement-breakpoint
CREATE TABLE "reservation_night" (
	"property_id" uuid NOT NULL,
	"reservation_room_id" uuid,
	"business_date" date,
	"room_type_id" uuid NOT NULL,
	"base_amount_minor" bigint NOT NULL,
	"tax_amount_minor" bigint NOT NULL,
	"currency" text NOT NULL,
	CONSTRAINT "reservation_night_pkey" PRIMARY KEY("reservation_room_id","business_date"),
	CONSTRAINT "reservation_night_amounts_check" CHECK ("base_amount_minor" >= 0 AND "tax_amount_minor" >= 0)
);
--> statement-breakpoint
CREATE TABLE "reservation_payment" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" uuid NOT NULL,
	"reservation_id" uuid NOT NULL,
	"payment_intent_id" text NOT NULL UNIQUE,
	"currency" text NOT NULL,
	"amount_minor" bigint NOT NULL,
	"status" text NOT NULL,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reservation_payment_amount_check" CHECK ("amount_minor" >= 0)
);
--> statement-breakpoint
CREATE TABLE "reservation_room" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" uuid NOT NULL,
	"reservation_id" uuid NOT NULL,
	"room_type_id" uuid NOT NULL,
	"rate_plan_id" uuid NOT NULL,
	"arrival_date" date NOT NULL,
	"departure_date" date NOT NULL,
	"adults" integer NOT NULL,
	"children" integer DEFAULT 0 NOT NULL,
	"status" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reservation_room_property_id_unique" UNIQUE("property_id","id"),
	CONSTRAINT "reservation_room_dates_check" CHECK ("arrival_date" < "departure_date"),
	CONSTRAINT "reservation_room_guest_count_check" CHECK ("adults" > 0 AND "children" >= 0)
);
--> statement-breakpoint
CREATE TABLE "reservation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" uuid NOT NULL,
	"sso_organization_id" uuid NOT NULL,
	"confirmation_code" text NOT NULL,
	"primary_guest_id" uuid NOT NULL,
	"status" text NOT NULL,
	"channel" text NOT NULL,
	"currency" text NOT NULL,
	"hold_expires_at" timestamp with time zone,
	"idempotency_key" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "reservation_property_id_unique" UNIQUE("property_id","id"),
	CONSTRAINT "reservation_confirmation_unique" UNIQUE("property_id","confirmation_code"),
	CONSTRAINT "reservation_idempotency_unique" UNIQUE("property_id","idempotency_key"),
	CONSTRAINT "reservation_hold_expiry_check" CHECK ("status" <> 'held' OR "hold_expires_at" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "revocation" (
	"jti" text PRIMARY KEY,
	"sid" text,
	"subject" text,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "room_allocation" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" uuid NOT NULL,
	"room_id" uuid NOT NULL,
	"reservation_room_id" uuid,
	"starts_on" date NOT NULL,
	"ends_on" date NOT NULL,
	"kind" text NOT NULL,
	"released_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "room_allocation_property_id_unique" UNIQUE("property_id","id"),
	CONSTRAINT "room_allocation_dates_check" CHECK ("starts_on" < "ends_on"),
	CONSTRAINT "room_allocation_kind_check" CHECK (
    ("kind" = 'reservation' AND "reservation_room_id" IS NOT NULL)
    OR ("kind" = 'maintenance' AND "reservation_room_id" IS NULL)
  )
);
--> statement-breakpoint
CREATE TABLE "room" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" uuid NOT NULL,
	"room_type_id" uuid NOT NULL,
	"number" text NOT NULL,
	"floor" text,
	"operational_status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "room_property_id_unique" UNIQUE("property_id","id"),
	CONSTRAINT "room_property_number_unique" UNIQUE("property_id","number")
);
--> statement-breakpoint
CREATE TABLE "room_type_inventory" (
	"property_id" uuid,
	"room_type_id" uuid,
	"business_date" date,
	"capacity" integer NOT NULL,
	"held" integer DEFAULT 0 NOT NULL,
	"booked" integer DEFAULT 0 NOT NULL,
	"blocked" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "room_type_inventory_pkey" PRIMARY KEY("property_id","room_type_id","business_date"),
	CONSTRAINT "room_type_inventory_capacity_check" CHECK (
    "held" >= 0 AND "booked" >= 0 AND "blocked" >= 0
    AND "held" + "booked" + "blocked" <= "capacity"
  )
);
--> statement-breakpoint
CREATE TABLE "room_type_rate" (
	"property_id" uuid,
	"room_type_id" uuid,
	"rate_plan_id" uuid,
	"business_date" date,
	"amount_minor" bigint NOT NULL,
	"currency" text NOT NULL,
	"min_nights" integer DEFAULT 1 NOT NULL,
	"closed_to_arrival" boolean DEFAULT false NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "room_type_rate_pkey" PRIMARY KEY("property_id","room_type_id","rate_plan_id","business_date"),
	CONSTRAINT "room_type_rate_values_check" CHECK ("amount_minor" >= 0 AND "min_nights" > 0)
);
--> statement-breakpoint
CREATE TABLE "room_type" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" uuid NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"max_adults" integer NOT NULL,
	"max_children" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'active' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "room_type_property_id_unique" UNIQUE("property_id","id"),
	CONSTRAINT "room_type_property_code_unique" UNIQUE("property_id","code"),
	CONSTRAINT "room_type_capacity_check" CHECK ("max_adults" > 0 AND "max_children" >= 0)
);
--> statement-breakpoint
CREATE TABLE "session" (
	"id" uuid DEFAULT gen_random_uuid(),
	"token" text NOT NULL UNIQUE,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ip_address" text,
	"user_agent" text,
	"sso_session_id" text,
	CONSTRAINT "native_session_pkey" PRIMARY KEY("id")
);
--> statement-breakpoint
CREATE TABLE "stay" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"property_id" uuid NOT NULL,
	"reservation_room_id" uuid NOT NULL UNIQUE,
	"status" text DEFAULT 'expected' NOT NULL,
	"checked_in_at" timestamp with time zone,
	"checked_out_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "stay_property_id_unique" UNIQUE("property_id","id"),
	CONSTRAINT "stay_checkout_check" CHECK ("checked_out_at" IS NULL OR ("checked_in_at" IS NOT NULL AND "checked_out_at" >= "checked_in_at"))
);
--> statement-breakpoint
CREATE TABLE "user" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid(),
	"external_user_id" text NOT NULL UNIQUE,
	"email_verified" boolean DEFAULT false NOT NULL,
	"sso_status" text DEFAULT 'active' NOT NULL,
	"name" text DEFAULT '' NOT NULL,
	"username" varchar(64),
	"role" "user_role_enum" DEFAULT 'user'::"user_role_enum" NOT NULL,
	"organization_id" uuid,
	"team_id" uuid,
	"status" "user_status" DEFAULT 'active'::"user_status" NOT NULL,
	"email" varchar(255) NOT NULL UNIQUE,
	"image" text,
	"ban_expires" timestamp with time zone,
	"banned_at" timestamp with time zone,
	"deleted_at" timestamp with time zone,
	"metadata" jsonb DEFAULT '{}' NOT NULL,
	"last_seen_at" timestamp with time zone,
	"synced_at" timestamp with time zone DEFAULT now() NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "user_team_context_requires_org" CHECK ("team_id" IS NULL OR "organization_id" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "verification" (
	"id" uuid DEFAULT gen_random_uuid(),
	"identifier" text NOT NULL,
	"value" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "native_verification_pkey" PRIMARY KEY("id")
);
--> statement-breakpoint
CREATE UNIQUE INDEX "account_provider_subject_unique" ON "account" ("provider_id","account_id");--> statement-breakpoint
CREATE INDEX "account_user_idx" ON "account" ("user_id");--> statement-breakpoint
CREATE INDEX "folio_reservation_idx" ON "folio" ("property_id","reservation_id");--> statement-breakpoint
CREATE INDEX "housekeeping_task_queue_idx" ON "housekeeping_task" ("property_id","status","due_at");--> statement-breakpoint
CREATE INDEX "maintenance_ticket_queue_idx" ON "maintenance_ticket" ("property_id","status");--> statement-breakpoint
CREATE INDEX "outbox_delivery_due_idx" ON "outbox_delivery" ("next_attempt_at") WHERE "delivered_at" IS NULL;--> statement-breakpoint
CREATE UNIQUE INDEX "platform_service_environment_endpoint" ON "platform_service" ("environment","endpoint") WHERE "deleted_at" IS NULL;--> statement-breakpoint
CREATE INDEX "proof_expires_idx" ON "proof" ("expires_at");--> statement-breakpoint
CREATE INDEX "property_commerce_link_property_idx" ON "property_commerce_link" ("property_id");--> statement-breakpoint
CREATE UNIQUE INDEX "property_commerce_link_primary_unique" ON "property_commerce_link" ("property_id") WHERE "is_primary";--> statement-breakpoint
CREATE INDEX "reservation_payment_reservation_idx" ON "reservation_payment" ("property_id","reservation_id");--> statement-breakpoint
CREATE INDEX "reservation_room_arrival_idx" ON "reservation_room" ("property_id","arrival_date");--> statement-breakpoint
CREATE INDEX "reservation_room_departure_idx" ON "reservation_room" ("property_id","departure_date");--> statement-breakpoint
CREATE INDEX "reservation_room_reservation_idx" ON "reservation_room" ("property_id","reservation_id");--> statement-breakpoint
CREATE INDEX "reservation_hold_expiry_idx" ON "reservation" ("hold_expires_at") WHERE "status" = 'held';--> statement-breakpoint
CREATE INDEX "revocation_sid_idx" ON "revocation" ("sid");--> statement-breakpoint
CREATE INDEX "revocation_expires_idx" ON "revocation" ("expires_at");--> statement-breakpoint
CREATE INDEX "native_session_user_idx" ON "session" ("user_id");--> statement-breakpoint
CREATE INDEX "native_session_sid_idx" ON "session" ("sso_session_id");--> statement-breakpoint
CREATE INDEX "user_last_seen_at_idx" ON "user" ("last_seen_at");--> statement-breakpoint
CREATE INDEX "user_external_user_id_idx" ON "user" ("external_user_id");--> statement-breakpoint
CREATE INDEX "user_status_idx" ON "user" ("status");--> statement-breakpoint
CREATE UNIQUE INDEX "user_username_lower_key" ON "user" (lower("username"));--> statement-breakpoint
CREATE INDEX "native_verification_identifier_idx" ON "verification" ("identifier");--> statement-breakpoint
ALTER TABLE "account" ADD CONSTRAINT "account_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "folio_entry" ADD CONSTRAINT "folio_entry_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "folio_entry" ADD CONSTRAINT "folio_entry_Gd4GebUD18Li_fkey" FOREIGN KEY ("property_id","folio_id","currency") REFERENCES "folio"("property_id","id","currency");--> statement-breakpoint
ALTER TABLE "folio_entry" ADD CONSTRAINT "folio_entry_XWs3CKLSVzuA_fkey" FOREIGN KEY ("folio_id","reverses_entry_id") REFERENCES "folio_entry"("folio_id","id");--> statement-breakpoint
ALTER TABLE "folio" ADD CONSTRAINT "folio_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "folio" ADD CONSTRAINT "folio_ge3GvSZUZRjP_fkey" FOREIGN KEY ("property_id","reservation_id") REFERENCES "reservation"("property_id","id");--> statement-breakpoint
ALTER TABLE "folio" ADD CONSTRAINT "folio_property_id_stay_id_stay_property_id_id_fkey" FOREIGN KEY ("property_id","stay_id") REFERENCES "stay"("property_id","id");--> statement-breakpoint
ALTER TABLE "guest" ADD CONSTRAINT "guest_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "housekeeping_task" ADD CONSTRAINT "housekeeping_task_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "housekeeping_task" ADD CONSTRAINT "housekeeping_task_assigned_user_id_user_id_fkey" FOREIGN KEY ("assigned_user_id") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "housekeeping_task" ADD CONSTRAINT "housekeeping_task_property_id_room_id_room_property_id_id_fkey" FOREIGN KEY ("property_id","room_id") REFERENCES "room"("property_id","id");--> statement-breakpoint
ALTER TABLE "housekeeping_task" ADD CONSTRAINT "housekeeping_task_property_id_stay_id_stay_property_id_id_fkey" FOREIGN KEY ("property_id","stay_id") REFERENCES "stay"("property_id","id");--> statement-breakpoint
ALTER TABLE "maintenance_ticket" ADD CONSTRAINT "maintenance_ticket_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "maintenance_ticket" ADD CONSTRAINT "maintenance_ticket_assigned_user_id_user_id_fkey" FOREIGN KEY ("assigned_user_id") REFERENCES "user"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "maintenance_ticket" ADD CONSTRAINT "maintenance_ticket_property_id_room_id_room_property_id_id_fkey" FOREIGN KEY ("property_id","room_id") REFERENCES "room"("property_id","id");--> statement-breakpoint
ALTER TABLE "maintenance_ticket" ADD CONSTRAINT "maintenance_ticket_jcxLV4QFT6SC_fkey" FOREIGN KEY ("property_id","room_allocation_id") REFERENCES "room_allocation"("property_id","id");--> statement-breakpoint
ALTER TABLE "outbox_delivery" ADD CONSTRAINT "outbox_delivery_event_id_outbox_event_id_fkey" FOREIGN KEY ("event_id") REFERENCES "outbox_event"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "outbox_event" ADD CONSTRAINT "outbox_event_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "property_commerce_link" ADD CONSTRAINT "property_commerce_link_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "property_media" ADD CONSTRAINT "property_media_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "property_team" ADD CONSTRAINT "property_team_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "rate_plan" ADD CONSTRAINT "rate_plan_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "reservation_guest" ADD CONSTRAINT "reservation_guest_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "reservation_guest" ADD CONSTRAINT "reservation_guest_0nMOeB8Oj68j_fkey" FOREIGN KEY ("property_id","sso_organization_id") REFERENCES "property"("id","sso_organization_id");--> statement-breakpoint
ALTER TABLE "reservation_guest" ADD CONSTRAINT "reservation_guest_8lVLMbreLqX3_fkey" FOREIGN KEY ("property_id","reservation_room_id") REFERENCES "reservation_room"("property_id","id");--> statement-breakpoint
ALTER TABLE "reservation_guest" ADD CONSTRAINT "reservation_guest_lnd6YS72nxpj_fkey" FOREIGN KEY ("sso_organization_id","guest_id") REFERENCES "guest"("sso_organization_id","id");--> statement-breakpoint
ALTER TABLE "reservation_night" ADD CONSTRAINT "reservation_night_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "reservation_night" ADD CONSTRAINT "reservation_night_HfqW4OKolsjF_fkey" FOREIGN KEY ("property_id","reservation_room_id") REFERENCES "reservation_room"("property_id","id");--> statement-breakpoint
ALTER TABLE "reservation_night" ADD CONSTRAINT "reservation_night_gFIDLNkWkZA3_fkey" FOREIGN KEY ("property_id","room_type_id") REFERENCES "room_type"("property_id","id");--> statement-breakpoint
ALTER TABLE "reservation_payment" ADD CONSTRAINT "reservation_payment_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "reservation_payment" ADD CONSTRAINT "reservation_payment_RUhbIgjRCOpF_fkey" FOREIGN KEY ("property_id","reservation_id") REFERENCES "reservation"("property_id","id");--> statement-breakpoint
ALTER TABLE "reservation_room" ADD CONSTRAINT "reservation_room_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "reservation_room" ADD CONSTRAINT "reservation_room_LTzoqsxvOjuu_fkey" FOREIGN KEY ("property_id","reservation_id") REFERENCES "reservation"("property_id","id");--> statement-breakpoint
ALTER TABLE "reservation_room" ADD CONSTRAINT "reservation_room_kHp9LXW5n978_fkey" FOREIGN KEY ("property_id","room_type_id") REFERENCES "room_type"("property_id","id");--> statement-breakpoint
ALTER TABLE "reservation_room" ADD CONSTRAINT "reservation_room_spOqVGk3LZ3o_fkey" FOREIGN KEY ("property_id","rate_plan_id") REFERENCES "rate_plan"("property_id","id");--> statement-breakpoint
ALTER TABLE "reservation" ADD CONSTRAINT "reservation_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "reservation" ADD CONSTRAINT "reservation_hlNFiirHj0PC_fkey" FOREIGN KEY ("property_id","sso_organization_id") REFERENCES "property"("id","sso_organization_id");--> statement-breakpoint
ALTER TABLE "reservation" ADD CONSTRAINT "reservation_UYBXPnAGYX9X_fkey" FOREIGN KEY ("sso_organization_id","primary_guest_id") REFERENCES "guest"("sso_organization_id","id");--> statement-breakpoint
ALTER TABLE "room_allocation" ADD CONSTRAINT "room_allocation_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "room_allocation" ADD CONSTRAINT "room_allocation_property_id_room_id_room_property_id_id_fkey" FOREIGN KEY ("property_id","room_id") REFERENCES "room"("property_id","id");--> statement-breakpoint
ALTER TABLE "room_allocation" ADD CONSTRAINT "room_allocation_9yLuHd0VHiUy_fkey" FOREIGN KEY ("property_id","reservation_room_id") REFERENCES "reservation_room"("property_id","id");--> statement-breakpoint
ALTER TABLE "room" ADD CONSTRAINT "room_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "room" ADD CONSTRAINT "room_property_id_room_type_id_room_type_property_id_id_fkey" FOREIGN KEY ("property_id","room_type_id") REFERENCES "room_type"("property_id","id");--> statement-breakpoint
ALTER TABLE "room_type_inventory" ADD CONSTRAINT "room_type_inventory_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "room_type_inventory" ADD CONSTRAINT "room_type_inventory_579oMl90dhh9_fkey" FOREIGN KEY ("property_id","room_type_id") REFERENCES "room_type"("property_id","id");--> statement-breakpoint
ALTER TABLE "room_type_rate" ADD CONSTRAINT "room_type_rate_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "room_type_rate" ADD CONSTRAINT "room_type_rate_5DV1sOqOuR0p_fkey" FOREIGN KEY ("property_id","room_type_id") REFERENCES "room_type"("property_id","id");--> statement-breakpoint
ALTER TABLE "room_type_rate" ADD CONSTRAINT "room_type_rate_wHOQQXJUK5N3_fkey" FOREIGN KEY ("property_id","rate_plan_id") REFERENCES "rate_plan"("property_id","id");--> statement-breakpoint
ALTER TABLE "room_type" ADD CONSTRAINT "room_type_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "session" ADD CONSTRAINT "session_user_id_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE;--> statement-breakpoint
ALTER TABLE "stay" ADD CONSTRAINT "stay_property_id_property_id_fkey" FOREIGN KEY ("property_id") REFERENCES "property"("id");--> statement-breakpoint
ALTER TABLE "stay" ADD CONSTRAINT "stay_BL9Iu0WQRcZj_fkey" FOREIGN KEY ("property_id","reservation_room_id") REFERENCES "reservation_room"("property_id","id");
