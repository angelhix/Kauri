import {
  boolean,
  check,
  date,
  index,
  numeric,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";

export const users = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  emailVerified: boolean("email_verified").notNull().default(false),
  image: text("image"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [uniqueIndex("user_email_unique").on(table.email)]);

export const sessions = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  token: text("token").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
}, (table) => [
  uniqueIndex("session_token_unique").on(table.token),
  index("session_user_id_idx").on(table.userId),
]);

export const accounts = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("account_id").notNull(),
  providerId: text("provider_id").notNull(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accessToken: text("access_token"),
  refreshToken: text("refresh_token"),
  idToken: text("id_token"),
  accessTokenExpiresAt: timestamp("access_token_expires_at", { withTimezone: true }),
  refreshTokenExpiresAt: timestamp("refresh_token_expires_at", { withTimezone: true }),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("account_user_id_idx").on(table.userId)]);

export const verifications = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [index("verification_identifier_idx").on(table.identifier)]);

export const portfolios = pgTable("portfolios", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  createdBy: text("created_by").notNull().references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  check("portfolio_name_length_check", sql`char_length(trim(${table.name})) between 1 and 80`),
]);

export const portfolioMembers = pgTable("portfolio_members", {
  id: uuid("id").primaryKey().defaultRandom(),
  portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  email: text("email").notNull().default(""),
  role: text("role").notNull().default("manager"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("portfolio_member_unique").on(table.portfolioId, table.userId),
  index("portfolio_members_user_id_idx").on(table.userId),
  check("portfolio_member_role_check", sql`${table.role} in ('owner', 'manager')`),
]);

export const transactions = pgTable("transactions", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  portfolioId: uuid("portfolio_id").references(() => portfolios.id, { onDelete: "cascade" }),
  kind: text("kind").notNull(),
  symbol: text("symbol"),
  quantity: numeric("quantity", { precision: 20, scale: 6, mode: "number" }).notNull().default(0),
  price: numeric("price", { precision: 20, scale: 2, mode: "number" }).notNull().default(0),
  targetPrice: numeric("target_price", { precision: 20, scale: 2, mode: "number" }).notNull().default(0),
  fees: numeric("fees", { precision: 20, scale: 2, mode: "number" }).notNull().default(0),
  amount: numeric("amount", { precision: 20, scale: 2, mode: "number" }).notNull().default(0),
  tradeDate: date("trade_date").notNull().defaultNow(),
  description: text("description").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  index("transactions_portfolio_date_idx").on(table.portfolioId, table.tradeDate),
  check("transaction_kind_check", sql`${table.kind} in ('achat', 'vente', 'dividende', 'depot', 'retrait')`),
  check("transaction_nonnegative_values_check", sql`${table.quantity} >= 0 and ${table.price} >= 0 and ${table.targetPrice} >= 0 and ${table.fees} >= 0 and ${table.amount} >= 0`),
]);

export const purchaseProposals = pgTable("purchase_proposals", {
  id: uuid("id").primaryKey().defaultRandom(),
  portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id, { onDelete: "cascade" }),
  proposedBy: text("proposed_by").notNull().references(() => users.id),
  symbol: text("symbol").notNull(),
  description: text("description").notNull().default(""),
  quantity: numeric("quantity", { precision: 20, scale: 6, mode: "number" }).notNull(),
  purchasePrice: numeric("purchase_price", { precision: 20, scale: 2, mode: "number" }).notNull(),
  targetPrice: numeric("target_price", { precision: 20, scale: 2, mode: "number" }).notNull(),
  fees: numeric("fees", { precision: 20, scale: 2, mode: "number" }).notNull().default(0),
  tradeDate: date("trade_date").notNull().defaultNow(),
  status: text("status").notNull().default("pending"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  executedAt: timestamp("executed_at", { withTimezone: true }),
}, (table) => [
  index("purchase_proposals_portfolio_idx").on(table.portfolioId, table.createdAt),
  check("proposal_values_check", sql`${table.quantity} > 0 and ${table.purchasePrice} > 0 and ${table.targetPrice} > 0 and ${table.fees} >= 0`),
  check("proposal_status_check", sql`${table.status} in ('pending', 'executed')`),
]);

export const proposalApprovals = pgTable("proposal_approvals", {
  proposalId: uuid("proposal_id").notNull().references(() => purchaseProposals.id, { onDelete: "cascade" }),
  userId: text("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [primaryKey({ columns: [table.proposalId, table.userId] })]);

export const portfolioInvitations = pgTable("portfolio_invitations", {
  id: uuid("id").primaryKey().defaultRandom(),
  token: uuid("token").notNull().defaultRandom(),
  portfolioId: uuid("portfolio_id").notNull().references(() => portfolios.id, { onDelete: "cascade" }),
  invitedBy: text("invited_by").notNull().references(() => users.id),
  expiresAt: timestamp("expires_at", { withTimezone: true }).notNull(),
  acceptedAt: timestamp("accepted_at", { withTimezone: true }),
  acceptedBy: text("accepted_by").references(() => users.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
}, (table) => [
  uniqueIndex("portfolio_invitation_token_unique").on(table.token),
  index("portfolio_invitations_portfolio_idx").on(table.portfolioId),
]);
