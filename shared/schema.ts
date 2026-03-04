import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, boolean, serial, jsonb, index } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

export const users = pgTable(
  "users",
  {
    id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
    email: varchar("email").unique(),
    username: varchar("username", { length: 20 }).unique(),
    firstName: varchar("first_name"),
    lastName: varchar("last_name"),
    profileImageUrl: text("profile_image_url"),
    headerImageUrl: text("header_image_url"),
    bio: text("bio"),
    isArtist: boolean("is_artist").default(false),
    minCommissionPrice: integer("min_commission_price").default(0),
    paymentInfo: text("payment_info"),
    phoneNumber: text("phone_number"),
    phoneVerified: boolean("phone_verified").default(false).notNull(),
    magnumOpusPostId: integer("magnum_opus_post_id"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow(),
  },
  (table) => [index("IDX_users_username").on(table.username)]
);

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  userId: varchar("user_id").notNull(),
  content: text("content").notNull(),
  imageUrl: text("image_url").notNull(),
  imageUrls: text("image_urls").array(),
  likesCount: integer("likes_count").default(0),
  commentsCount: integer("comments_count").default(0),
  impressionsCount: integer("impressions_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
});

export const commissions = pgTable("commissions", {
  id: serial("id").primaryKey(),
  clientId: varchar("client_id").notNull(),
  artistId: varchar("artist_id").notNull(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  budget: integer("budget").notNull(),
  moodboardUrls: text("moodboard_urls").array(),
  status: text("status").notNull().default("pending"),

  // New workflow fields
  commissionType: text("commission_type").default("illustration"),
  deadline: timestamp("deadline"),
  usageRights: text("usage_rights").default("personal"),
  revisions: integer("revisions").default(3),
  revisionsUsed: integer("revisions_used").default(0),

  // Progress tracking
  stage: text("stage"),

  // Payment
  paymentStatus: text("payment_status").notNull().default("unpaid"),
  quotedPrice: integer("quoted_price"),

  // Delivery
  deliveryUrl: text("delivery_url"),
  deliveredAt: timestamp("delivered_at"),
  approvedAt: timestamp("approved_at"),

  createdAt: timestamp("created_at").defaultNow(),
});

export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  commissionId: integer("commission_id").notNull(),
  senderId: varchar("sender_id").notNull(),
  content: text("content"),
  attachmentUrl: text("attachment_url"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const postComments = pgTable("post_comments_v2", {
  id: serial("id").primaryKey(),
  postId: integer("post_id").notNull(),
  userId: varchar("user_id").notNull(),
  content: text("content").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const likes = pgTable("likes", {
  userId: varchar("user_id").notNull(),
  postId: integer("post_id").notNull(),
});

export const follows = pgTable("follows", {
  followerId: varchar("follower_id").notNull(),
  followeeId: varchar("followee_id").notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true });
export const insertPostSchema = createInsertSchema(posts).omit({ id: true, createdAt: true, likesCount: true, commentsCount: true });
export const insertCommissionSchema = createInsertSchema(commissions).omit({ 
  id: true, createdAt: true, status: true,
  stage: true, paymentStatus: true, revisionsUsed: true,
  deliveryUrl: true, deliveredAt: true, approvedAt: true, quotedPrice: true
}).extend({
  deadline: z.union([z.date(), z.string().transform(s => s ? new Date(s) : null), z.null()]).optional(),
});
export const insertPostCommentSchema = createInsertSchema(postComments).omit({ id: true, createdAt: true });
export const insertLikeSchema = createInsertSchema(likes);
export const insertMessageSchema = createInsertSchema(messages).omit({ id: true, createdAt: true });
export const insertFollowSchema = createInsertSchema(follows);

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Post = typeof posts.$inferSelect;
export type InsertPost = z.infer<typeof insertPostSchema>;
export type Commission = typeof commissions.$inferSelect;
export type InsertCommission = z.infer<typeof insertCommissionSchema>;
export type PostComment = typeof postComments.$inferSelect;
export type InsertPostComment = z.infer<typeof insertPostCommentSchema>;
export type Like = typeof likes.$inferSelect;
export type Message = typeof messages.$inferSelect;

export type PostWithUser = Post & { user: User; hasLiked?: boolean };
export type CommissionWithUsers = Commission & { client: User; artist: User };
export type PostCommentWithUser = PostComment & { user: User };
