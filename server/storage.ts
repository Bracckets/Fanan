import { db } from "./db";
import { 
  users, posts, commissions, messages, postComments, likes, follows,
  type User, type InsertUser,
  type Post, type InsertPost,
  type Commission, type InsertCommission,
  type PostComment, type InsertPostComment,
  type Like, type InsertLike,
  type Message, type InsertMessage,
  type PostWithUser, type CommissionWithUsers, type PostCommentWithUser
} from "@shared/schema";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // users
  getUser(id: string): Promise<User | undefined>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User>;
  getArtists(): Promise<User[]>;

  // follows
  toggleFollow(followerId: string, followeeId: string): Promise<{ isFollowing: boolean; followersCount: number }>;
  isFollowing(followerId: string, followeeId: string): Promise<boolean>;
  getFollowersCount(userId: string): Promise<number>;
  getFollowingCount(userId: string): Promise<number>;

  // posts
  getPosts(currentUserId?: string): Promise<PostWithUser[]>;
  getPost(id: number): Promise<PostWithUser | undefined>;
  createPost(userId: string, post: InsertPost): Promise<Post>;
  toggleLike(userId: string, postId: number): Promise<{ likesCount: number; hasLiked: boolean }>;
  getUserLikedPostIds(userId: string): Promise<Set<number>>;
  getComments(postId: number): Promise<PostCommentWithUser[]>;
  createComment(postId: number, userId: string, content: string): Promise<PostComment>;

  // commissions
  getCommissions(userId: string): Promise<CommissionWithUsers[]>;
  getCommission(id: number): Promise<CommissionWithUsers | undefined>;
  createCommission(clientId: string, commission: InsertCommission): Promise<Commission>;
  updateCommissionStatus(id: number, status: string): Promise<Commission | undefined>;
  updateCommissionFields(id: number, fields: Partial<Commission>): Promise<Commission | undefined>;

  // messages
  getMessages(commissionId: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const [updated] = await db.update(users).set({ ...updates, updatedAt: new Date() }).where(eq(users.id, id)).returning();
    return updated;
  }

  async getArtists(): Promise<User[]> {
    return await db.select().from(users).where(eq(users.isArtist, true));
  }

  async toggleFollow(followerId: string, followeeId: string): Promise<{ isFollowing: boolean; followersCount: number }> {
    const [existing] = await db.select().from(follows).where(
      and(eq(follows.followerId, followerId), eq(follows.followeeId, followeeId))
    );
    let isFollowing = false;
    if (existing) {
      await db.delete(follows).where(and(eq(follows.followerId, followerId), eq(follows.followeeId, followeeId)));
    } else {
      await db.insert(follows).values({ followerId, followeeId });
      isFollowing = true;
    }
    const followersCount = await this.getFollowersCount(followeeId);
    return { isFollowing, followersCount };
  }

  async isFollowing(followerId: string, followeeId: string): Promise<boolean> {
    const [existing] = await db.select().from(follows).where(
      and(eq(follows.followerId, followerId), eq(follows.followeeId, followeeId))
    );
    return !!existing;
  }

  async getFollowersCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(follows).where(eq(follows.followeeId, userId));
    return result[0]?.count || 0;
  }

  async getFollowingCount(userId: string): Promise<number> {
    const result = await db.select({ count: sql<number>`count(*)` }).from(follows).where(eq(follows.followerId, userId));
    return result[0]?.count || 0;
  }

  async getPosts(currentUserId?: string): Promise<PostWithUser[]> {
    const allPosts = await db.select().from(posts).orderBy(desc(posts.createdAt));
    const likedPostIds = currentUserId ? await this.getUserLikedPostIds(currentUserId) : new Set<number>();
    const result = await Promise.all(allPosts.map(async (p) => {
      const user = await this.getUser(p.userId);
      return { ...p, user: user!, hasLiked: likedPostIds.has(p.id) };
    }));
    return result;
  }

  async getUserLikedPostIds(userId: string): Promise<Set<number>> {
    const userLikes = await db.select({ postId: likes.postId }).from(likes).where(eq(likes.userId, userId));
    return new Set(userLikes.map(l => l.postId));
  }

  async getPost(id: number): Promise<PostWithUser | undefined> {
    const [post] = await db.select().from(posts).where(eq(posts.id, id));
    if (!post) return undefined;
    const user = await this.getUser(post.userId);
    return { ...post, user: user! };
  }

  async createPost(userId: string, post: InsertPost): Promise<Post> {
    const [created] = await db.insert(posts).values({ ...post, userId }).returning();
    return created;
  }

  async toggleLike(userId: string, postId: number): Promise<{ likesCount: number; hasLiked: boolean }> {
    const [existingLike] = await db.select().from(likes).where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
    
    let hasLiked = false;
    if (existingLike) {
      await db.delete(likes).where(and(eq(likes.userId, userId), eq(likes.postId, postId)));
      const post = await this.getPost(postId);
      const newCount = Math.max(0, (post?.likesCount || 1) - 1);
      await db.update(posts).set({ likesCount: newCount }).where(eq(posts.id, postId));
    } else {
      await db.insert(likes).values({ userId, postId });
      const post = await this.getPost(postId);
      const newCount = (post?.likesCount || 0) + 1;
      await db.update(posts).set({ likesCount: newCount }).where(eq(posts.id, postId));
      hasLiked = true;
    }
    
    const updatedPost = await this.getPost(postId);
    return { likesCount: updatedPost?.likesCount || 0, hasLiked };
  }

  async getCommissions(userId: string): Promise<CommissionWithUsers[]> {
    const allCommissions = await db.select()
      .from(commissions)
      .where(sql`${commissions.clientId} = ${userId} OR ${commissions.artistId} = ${userId}`)
      .orderBy(desc(commissions.createdAt));

    return await Promise.all(allCommissions.map(async (c) => {
      const client = await this.getUser(c.clientId);
      const artist = await this.getUser(c.artistId);
      return { ...c, client: client!, artist: artist! };
    }));
  }

  async getCommission(id: number): Promise<CommissionWithUsers | undefined> {
    const [commission] = await db.select().from(commissions).where(eq(commissions.id, id));
    if (!commission) return undefined;
    const client = await this.getUser(commission.clientId);
    const artist = await this.getUser(commission.artistId);
    return { ...commission, client: client!, artist: artist! };
  }

  async createCommission(clientId: string, commission: InsertCommission): Promise<Commission> {
    const [created] = await db.insert(commissions).values({ ...commission, clientId }).returning();
    return created;
  }

  async updateCommissionStatus(id: number, status: string): Promise<Commission | undefined> {
    const [updated] = await db.update(commissions).set({ status }).where(eq(commissions.id, id)).returning();
    return updated;
  }

  async updateCommissionFields(id: number, fields: Partial<Commission>): Promise<Commission | undefined> {
    const [updated] = await db.update(commissions).set(fields as any).where(eq(commissions.id, id)).returning();
    return updated;
  }

  async getMessages(commissionId: number): Promise<Message[]> {
    return await db.select().from(messages).where(eq(messages.commissionId, commissionId)).orderBy(messages.createdAt);
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const [created] = await db.insert(messages).values(message).returning();
    return created;
  }

  async getComments(postId: number): Promise<PostCommentWithUser[]> {
    const allComments = await db.select().from(postComments).where(eq(postComments.postId, postId)).orderBy(desc(postComments.createdAt));
    return await Promise.all(allComments.map(async (c) => {
      const user = await this.getUser(c.userId);
      return { ...c, user: user! };
    }));
  }

  async createComment(postId: number, userId: string, content: string): Promise<PostComment> {
    const [created] = await db.insert(postComments).values({ postId, userId, content }).returning();
    const post = await this.getPost(postId);
    const newCount = (post?.commentsCount || 0) + 1;
    await db.update(posts).set({ commentsCount: newCount }).where(eq(posts.id, postId));
    return created;
  }
}

export const storage = new DatabaseStorage();
