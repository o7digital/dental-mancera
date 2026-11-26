import { sqliteTable, text, uniqueIndex } from "drizzle-orm/sqlite-core";
import { sql } from "drizzle-orm";
export const slots = sqliteTable("slots", { slot: text("slot").primaryKey() });
export const appointments = sqliteTable(
  "appointments",
  {
    ref: text("ref").primaryKey(),
    secret: text("secret").notNull().unique(),
    name: text("name").notNull(),
    phone: text("phone").notNull(),
    service: text("service").notNull(),
    day: text("day").notNull(),
    period: text("period").notNull(),
    slot: text("slot"),
    status: text("status").notNull(),
    created: text("created").notNull(),
  },
  (table) => [
    uniqueIndex("one_visit_per_slot")
      .on(table.slot)
      .where(sql`status = 'confirmed'`),
  ],
);
