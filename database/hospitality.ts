import { sql } from "drizzle-orm"
import {
  bigint,
  boolean,
  check,
  date,
  foreignKey,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  time,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core"
import { userTable } from "./auth"

const id = () => uuid("id").primaryKey().defaultRandom()
const instant = (name: string) => timestamp(name, { withTimezone: true })
const createdAt = () => instant("created_at").notNull().defaultNow()
const updatedAt = () => instant("updated_at").notNull().defaultNow()
const currency = () => text("currency").notNull()
const money = (name: string) => bigint(name, { mode: "number" }).notNull()

export const propertyTable = pgTable("property", {
  id: id(),
  ssoOrganizationId: uuid("sso_organization_id").notNull(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  timezone: text("timezone").notNull(),
  currency: currency(),
  checkInTime: time("check_in_time").notNull(),
  checkOutTime: time("check_out_time").notNull(),
  status: text("status", { enum: ["active", "inactive"] }).notNull().default("active"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  unique("property_organization_code_unique").on(t.ssoOrganizationId, t.code),
  unique("property_id_organization_unique").on(t.id, t.ssoOrganizationId),
])

const propertyId = () => uuid("property_id").notNull().references(() => propertyTable.id)
const roomTypeId = () => uuid("room_type_id").notNull()

export const propertyTeamTable = pgTable("property_team", {
  propertyId: propertyId(),
  ssoTeamId: uuid("sso_team_id").notNull(),
  createdAt: createdAt(),
}, (t) => [primaryKey({ columns: [t.propertyId, t.ssoTeamId] })])

export const propertyCommerceLinkTable = pgTable("property_commerce_link", {
  propertyId: propertyId(),
  commerceMerchantId: uuid("commerce_merchant_id").notNull(),
  commerceStoreId: uuid("commerce_store_id").primaryKey(),
  isPrimary: boolean("is_primary").notNull().default(false),
  createdAt: createdAt(),
}, (t) => [
  index("property_commerce_link_property_idx").on(t.propertyId),
  uniqueIndex("property_commerce_link_primary_unique").on(t.propertyId).where(sql`${t.isPrimary}`),
])

export const roomTypeTable = pgTable("room_type", {
  id: id(),
  propertyId: propertyId(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  maxAdults: integer("max_adults").notNull(),
  maxChildren: integer("max_children").notNull().default(0),
  status: text("status", { enum: ["active", "inactive"] }).notNull().default("active"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  unique("room_type_property_id_unique").on(t.propertyId, t.id),
  unique("room_type_property_code_unique").on(t.propertyId, t.code),
  check("room_type_capacity_check", sql`${t.maxAdults} > 0 AND ${t.maxChildren} >= 0`),
])

export const roomTable = pgTable("room", {
  id: id(),
  propertyId: propertyId(),
  roomTypeId: roomTypeId(),
  number: text("number").notNull(),
  floor: text("floor"),
  operationalStatus: text("operational_status", {
    enum: ["active", "out_of_service", "retired"],
  }).notNull().default("active"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  unique("room_property_id_unique").on(t.propertyId, t.id),
  unique("room_property_number_unique").on(t.propertyId, t.number),
  foreignKey({
    columns: [t.propertyId, t.roomTypeId],
    foreignColumns: [roomTypeTable.propertyId, roomTypeTable.id],
  }),
])

export const ratePlanTable = pgTable("rate_plan", {
  id: id(),
  propertyId: propertyId(),
  code: text("code").notNull(),
  name: text("name").notNull(),
  cancellationPolicy: text("cancellation_policy"),
  mealPlan: text("meal_plan"),
  status: text("status", { enum: ["active", "inactive"] }).notNull().default("active"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  unique("rate_plan_property_id_unique").on(t.propertyId, t.id),
  unique("rate_plan_property_code_unique").on(t.propertyId, t.code),
])

export const roomTypeRateTable = pgTable("room_type_rate", {
  propertyId: propertyId(),
  roomTypeId: roomTypeId(),
  ratePlanId: uuid("rate_plan_id").notNull(),
  businessDate: date("business_date").notNull(),
  amountMinor: money("amount_minor"),
  currency: currency(),
  minNights: integer("min_nights").notNull().default(1),
  closedToArrival: boolean("closed_to_arrival").notNull().default(false),
  updatedAt: updatedAt(),
}, (t) => [
  primaryKey({ columns: [t.propertyId, t.roomTypeId, t.ratePlanId, t.businessDate] }),
  foreignKey({ columns: [t.propertyId, t.roomTypeId], foreignColumns: [roomTypeTable.propertyId, roomTypeTable.id] }),
  foreignKey({ columns: [t.propertyId, t.ratePlanId], foreignColumns: [ratePlanTable.propertyId, ratePlanTable.id] }),
  check("room_type_rate_values_check", sql`${t.amountMinor} >= 0 AND ${t.minNights} > 0`),
])

export const roomTypeInventoryTable = pgTable("room_type_inventory", {
  propertyId: propertyId(),
  roomTypeId: roomTypeId(),
  businessDate: date("business_date").notNull(),
  capacity: integer("capacity").notNull(),
  held: integer("held").notNull().default(0),
  booked: integer("booked").notNull().default(0),
  blocked: integer("blocked").notNull().default(0),
  updatedAt: updatedAt(),
}, (t) => [
  primaryKey({ columns: [t.propertyId, t.roomTypeId, t.businessDate] }),
  foreignKey({ columns: [t.propertyId, t.roomTypeId], foreignColumns: [roomTypeTable.propertyId, roomTypeTable.id] }),
  check("room_type_inventory_capacity_check", sql`
    ${t.held} >= 0 AND ${t.booked} >= 0 AND ${t.blocked} >= 0
    AND ${t.held} + ${t.booked} + ${t.blocked} <= ${t.capacity}
  `),
])

export const guestTable = pgTable("guest", {
  id: id(),
  ssoOrganizationId: uuid("sso_organization_id").notNull(),
  userId: uuid("user_id").references(() => userTable.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  email: text("email"),
  phone: text("phone"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  unique("guest_organization_id_unique").on(t.ssoOrganizationId, t.id),
  unique("guest_organization_user_unique").on(t.ssoOrganizationId, t.userId),
])

export const reservationTable = pgTable("reservation", {
  id: id(),
  propertyId: propertyId(),
  ssoOrganizationId: uuid("sso_organization_id").notNull(),
  confirmationCode: text("confirmation_code").notNull(),
  primaryGuestId: uuid("primary_guest_id").notNull(),
  status: text("status", {
    enum: ["held", "confirmed", "cancelled", "expired", "completed", "no_show", "needs_reconciliation"],
  }).notNull(),
  channel: text("channel").notNull(),
  currency: currency(),
  holdExpiresAt: instant("hold_expires_at"),
  idempotencyKey: text("idempotency_key"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  unique("reservation_property_id_unique").on(t.propertyId, t.id),
  unique("reservation_confirmation_unique").on(t.propertyId, t.confirmationCode),
  unique("reservation_idempotency_unique").on(t.propertyId, t.idempotencyKey),
  foreignKey({ columns: [t.propertyId, t.ssoOrganizationId], foreignColumns: [propertyTable.id, propertyTable.ssoOrganizationId] }),
  foreignKey({ columns: [t.ssoOrganizationId, t.primaryGuestId], foreignColumns: [guestTable.ssoOrganizationId, guestTable.id] }),
  index("reservation_hold_expiry_idx").on(t.holdExpiresAt).where(sql`${t.status} = 'held'`),
  check("reservation_hold_expiry_check", sql`${t.status} <> 'held' OR ${t.holdExpiresAt} IS NOT NULL`),
])

export const reservationRoomTable = pgTable("reservation_room", {
  id: id(),
  propertyId: propertyId(),
  reservationId: uuid("reservation_id").notNull(),
  roomTypeId: roomTypeId(),
  ratePlanId: uuid("rate_plan_id").notNull(),
  arrivalDate: date("arrival_date").notNull(),
  departureDate: date("departure_date").notNull(),
  adults: integer("adults").notNull(),
  children: integer("children").notNull().default(0),
  status: text("status", { enum: ["held", "confirmed", "cancelled", "completed", "no_show"] }).notNull(),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  unique("reservation_room_property_id_unique").on(t.propertyId, t.id),
  foreignKey({ columns: [t.propertyId, t.reservationId], foreignColumns: [reservationTable.propertyId, reservationTable.id] }),
  foreignKey({ columns: [t.propertyId, t.roomTypeId], foreignColumns: [roomTypeTable.propertyId, roomTypeTable.id] }),
  foreignKey({ columns: [t.propertyId, t.ratePlanId], foreignColumns: [ratePlanTable.propertyId, ratePlanTable.id] }),
  check("reservation_room_dates_check", sql`${t.arrivalDate} < ${t.departureDate}`),
  check("reservation_room_guest_count_check", sql`${t.adults} > 0 AND ${t.children} >= 0`),
  index("reservation_room_arrival_idx").on(t.propertyId, t.arrivalDate),
  index("reservation_room_departure_idx").on(t.propertyId, t.departureDate),
  index("reservation_room_reservation_idx").on(t.propertyId, t.reservationId),
])

export const reservationGuestTable = pgTable("reservation_guest", {
  propertyId: propertyId(),
  ssoOrganizationId: uuid("sso_organization_id").notNull(),
  reservationRoomId: uuid("reservation_room_id").notNull(),
  guestId: uuid("guest_id").notNull(),
}, (t) => [
  primaryKey({ columns: [t.reservationRoomId, t.guestId] }),
  foreignKey({ columns: [t.propertyId, t.ssoOrganizationId], foreignColumns: [propertyTable.id, propertyTable.ssoOrganizationId] }),
  foreignKey({ columns: [t.propertyId, t.reservationRoomId], foreignColumns: [reservationRoomTable.propertyId, reservationRoomTable.id] }),
  foreignKey({ columns: [t.ssoOrganizationId, t.guestId], foreignColumns: [guestTable.ssoOrganizationId, guestTable.id] }),
])

export const reservationNightTable = pgTable("reservation_night", {
  propertyId: propertyId(),
  reservationRoomId: uuid("reservation_room_id").notNull(),
  businessDate: date("business_date").notNull(),
  roomTypeId: roomTypeId(),
  baseAmountMinor: money("base_amount_minor"),
  taxAmountMinor: money("tax_amount_minor"),
  currency: currency(),
}, (t) => [
  primaryKey({ columns: [t.reservationRoomId, t.businessDate] }),
  foreignKey({ columns: [t.propertyId, t.reservationRoomId], foreignColumns: [reservationRoomTable.propertyId, reservationRoomTable.id] }),
  foreignKey({ columns: [t.propertyId, t.roomTypeId], foreignColumns: [roomTypeTable.propertyId, roomTypeTable.id] }),
  check("reservation_night_amounts_check", sql`${t.baseAmountMinor} >= 0 AND ${t.taxAmountMinor} >= 0`),
])

export const roomAllocationTable = pgTable("room_allocation", {
  id: id(),
  propertyId: propertyId(),
  roomId: uuid("room_id").notNull(),
  reservationRoomId: uuid("reservation_room_id"),
  startsOn: date("starts_on").notNull(),
  endsOn: date("ends_on").notNull(),
  kind: text("kind", { enum: ["reservation", "maintenance"] }).notNull(),
  releasedAt: instant("released_at"),
  createdAt: createdAt(),
}, (t) => [
  unique("room_allocation_property_id_unique").on(t.propertyId, t.id),
  foreignKey({ columns: [t.propertyId, t.roomId], foreignColumns: [roomTable.propertyId, roomTable.id] }),
  foreignKey({ columns: [t.propertyId, t.reservationRoomId], foreignColumns: [reservationRoomTable.propertyId, reservationRoomTable.id] }),
  check("room_allocation_dates_check", sql`${t.startsOn} < ${t.endsOn}`),
  check("room_allocation_kind_check", sql`
    (${t.kind} = 'reservation' AND ${t.reservationRoomId} IS NOT NULL)
    OR (${t.kind} = 'maintenance' AND ${t.reservationRoomId} IS NULL)
  `),
])

export const stayTable = pgTable("stay", {
  id: id(),
  propertyId: propertyId(),
  reservationRoomId: uuid("reservation_room_id").notNull().unique(),
  status: text("status", { enum: ["expected", "checked_in", "checked_out"] }).notNull().default("expected"),
  checkedInAt: instant("checked_in_at"),
  checkedOutAt: instant("checked_out_at"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  unique("stay_property_id_unique").on(t.propertyId, t.id),
  foreignKey({ columns: [t.propertyId, t.reservationRoomId], foreignColumns: [reservationRoomTable.propertyId, reservationRoomTable.id] }),
  check("stay_checkout_check", sql`${t.checkedOutAt} IS NULL OR (${t.checkedInAt} IS NOT NULL AND ${t.checkedOutAt} >= ${t.checkedInAt})`),
])

export const housekeepingTaskTable = pgTable("housekeeping_task", {
  id: id(),
  propertyId: propertyId(),
  roomId: uuid("room_id").notNull(),
  stayId: uuid("stay_id"),
  assignedUserId: uuid("assigned_user_id").references(() => userTable.id, { onDelete: "set null" }),
  kind: text("kind").notNull(),
  status: text("status", { enum: ["pending", "in_progress", "completed", "cancelled"] }).notNull().default("pending"),
  dueAt: instant("due_at"),
  completedAt: instant("completed_at"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  foreignKey({ columns: [t.propertyId, t.roomId], foreignColumns: [roomTable.propertyId, roomTable.id] }),
  foreignKey({ columns: [t.propertyId, t.stayId], foreignColumns: [stayTable.propertyId, stayTable.id] }),
  index("housekeeping_task_queue_idx").on(t.propertyId, t.status, t.dueAt),
])

export const maintenanceTicketTable = pgTable("maintenance_ticket", {
  id: id(),
  propertyId: propertyId(),
  roomId: uuid("room_id"),
  roomAllocationId: uuid("room_allocation_id"),
  assignedUserId: uuid("assigned_user_id").references(() => userTable.id, { onDelete: "set null" }),
  severity: text("severity").notNull(),
  status: text("status", { enum: ["open", "in_progress", "resolved", "cancelled"] }).notNull().default("open"),
  description: text("description").notNull(),
  resolvedAt: instant("resolved_at"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  foreignKey({ columns: [t.propertyId, t.roomId], foreignColumns: [roomTable.propertyId, roomTable.id] }),
  foreignKey({ columns: [t.propertyId, t.roomAllocationId], foreignColumns: [roomAllocationTable.propertyId, roomAllocationTable.id] }),
  index("maintenance_ticket_queue_idx").on(t.propertyId, t.status),
])

export const folioTable = pgTable("folio", {
  id: id(),
  propertyId: propertyId(),
  reservationId: uuid("reservation_id").notNull(),
  stayId: uuid("stay_id"),
  currency: currency(),
  status: text("status", { enum: ["open", "closed"] }).notNull().default("open"),
  closedAt: instant("closed_at"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  unique("folio_property_id_currency_unique").on(t.propertyId, t.id, t.currency),
  foreignKey({ columns: [t.propertyId, t.reservationId], foreignColumns: [reservationTable.propertyId, reservationTable.id] }),
  foreignKey({ columns: [t.propertyId, t.stayId], foreignColumns: [stayTable.propertyId, stayTable.id] }),
  index("folio_reservation_idx").on(t.propertyId, t.reservationId),
])

export const folioEntryTable = pgTable("folio_entry", {
  id: id(),
  propertyId: propertyId(),
  folioId: uuid("folio_id").notNull(),
  kind: text("kind").notNull(),
  amountMinor: money("amount_minor"),
  currency: currency(),
  businessDate: date("business_date").notNull(),
  postingKey: text("posting_key").notNull(),
  sourceType: text("source_type").notNull(),
  sourceId: text("source_id").notNull(),
  reversesEntryId: uuid("reverses_entry_id"),
  createdAt: createdAt(),
}, (t) => [
  unique("folio_entry_posting_unique").on(t.folioId, t.postingKey),
  unique("folio_entry_folio_id_unique").on(t.folioId, t.id),
  foreignKey({ columns: [t.propertyId, t.folioId, t.currency], foreignColumns: [folioTable.propertyId, folioTable.id, folioTable.currency] }),
  foreignKey({ columns: [t.folioId, t.reversesEntryId], foreignColumns: [t.folioId, t.id] }),
  unique("folio_entry_reverse_unique").on(t.reversesEntryId),
  check("folio_entry_reverse_check", sql`${t.reversesEntryId} IS DISTINCT FROM ${t.id}`),
])

export const reservationPaymentTable = pgTable("reservation_payment", {
  id: id(),
  propertyId: propertyId(),
  reservationId: uuid("reservation_id").notNull(),
  paymentIntentId: text("payment_intent_id").notNull().unique(),
  currency: currency(),
  amountMinor: money("amount_minor"),
  status: text("status").notNull(),
  syncedAt: instant("synced_at").notNull().defaultNow(),
}, (t) => [
  foreignKey({ columns: [t.propertyId, t.reservationId], foreignColumns: [reservationTable.propertyId, reservationTable.id] }),
  check("reservation_payment_amount_check", sql`${t.amountMinor} >= 0`),
  index("reservation_payment_reservation_idx").on(t.propertyId, t.reservationId),
])

export const propertyMediaTable = pgTable("property_media", {
  propertyId: propertyId(),
  mediaAssetId: uuid("media_asset_id").notNull(),
  sortOrder: integer("sort_order").notNull().default(0),
  altText: text("alt_text"),
}, (t) => [
  primaryKey({ columns: [t.propertyId, t.mediaAssetId] }),
  check("property_media_sort_order_check", sql`${t.sortOrder} >= 0`),
])

export const outboxEventTable = pgTable("outbox_event", {
  id: id(),
  propertyId: propertyId(),
  topic: text("topic").notNull(),
  aggregateId: uuid("aggregate_id").notNull(),
  payload: jsonb("payload").notNull(),
  idempotencyKey: text("idempotency_key").notNull(),
  createdAt: createdAt(),
}, (t) => [
  unique("outbox_event_idempotency_unique").on(t.propertyId, t.topic, t.idempotencyKey),
])

export const outboxDeliveryTable = pgTable("outbox_delivery", {
  eventId: uuid("event_id").notNull().references(() => outboxEventTable.id, { onDelete: "cascade" }),
  destination: text("destination").notNull(),
  attemptCount: integer("attempt_count").notNull().default(0),
  nextAttemptAt: instant("next_attempt_at").notNull().defaultNow(),
  deliveredAt: instant("delivered_at"),
}, (t) => [
  primaryKey({ columns: [t.eventId, t.destination] }),
  index("outbox_delivery_due_idx").on(t.nextAttemptAt).where(sql`${t.deliveredAt} IS NULL`),
  check("outbox_delivery_attempt_count_check", sql`${t.attemptCount} >= 0`),
])
