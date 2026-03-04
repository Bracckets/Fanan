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
import { eq, desc, and, sql, inArray } from "drizzle-orm";

export interface IStorage {
  // users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  isUsernameAvailable(username: string, excludeUserId?: string): Promise<boolean>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User>;
  updateUserPhone(id: string, phoneNumber: string, verified: boolean): Promise<User>;
  getArtists(): Promise<User[]>;

  // follows
  toggleFollow(followerId: string, followeeId: string): Promise<{ isFollowing: boolean; followersCount: number }>;
  isFollowing(followerId: string, followeeId: string): Promise<boolean>;
  getFollowersCount(userId: string): Promise<number>;
  getFollowingCount(userId: string): Promise<number>;
  getFollowersList(userId: string): Promise<User[]>;
  getFollowingList(userId: string): Promise<User[]>;

  // posts
  getPosts(currentUserId?: string): Promise<PostWithUser[]>;
  getFeed(currentUserId: string | undefined, tab: 'for_you' | 'following', page: number, limit: number): Promise<{ posts: (PostWithUser & { feedSection: string })[]; hasMore: boolean }>;
  getFollowedUserIds(userId: string): Promise<string[]>;
  incrementImpressions(postIds: number[]): Promise<void>;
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

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username.toLowerCase()));
    return user;
  }

  async isUsernameAvailable(username: string, excludeUserId?: string): Promise<boolean> {
    const [existing] = await db.select({ id: users.id }).from(users).where(eq(users.username, username.toLowerCase()));
    if (!existing) return true;
    if (excludeUserId && existing.id === excludeUserId) return true;
    return false;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User> {
    const userUpdates: any = { ...updates, updatedAt: new Date() };
    if (userUpdates.username) {
      userUpdates.username = userUpdates.username.toLowerCase();
    }
    const [updated] = await db.update(users).set(userUpdates).where(eq(users.id, id)).returning();
    return updated;
  }

  async updateUserPhone(id: string, phoneNumber: string, verified: boolean): Promise<User> {
    const [updated] = await db.update(users).set({ phoneNumber, phoneVerified: verified, updatedAt: new Date() }).where(eq(users.id, id)).returning();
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

  async getFollowersList(userId: string): Promise<User[]> {
    const rows = await db.select({ followerId: follows.followerId }).from(follows).where(eq(follows.followeeId, userId));
    if (rows.length === 0) return [];
    const ids = rows.map(r => r.followerId);
    return await db.select().from(users).where(inArray(users.id, ids));
  }

  async getFollowingList(userId: string): Promise<User[]> {
    const rows = await db.select({ followeeId: follows.followeeId }).from(follows).where(eq(follows.followerId, userId));
    if (rows.length === 0) return [];
    const ids = rows.map(r => r.followeeId);
    return await db.select().from(users).where(inArray(users.id, ids));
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

  async getFollowedUserIds(userId: string): Promise<string[]> {
    const rows = await db.select({ followeeId: follows.followeeId }).from(follows).where(eq(follows.followerId, userId));
    return rows.map(r => r.followeeId);
  }

  async incrementImpressions(postIds: number[]): Promise<void> {
    if (postIds.length === 0) return;
    await db.update(posts)
      .set({ impressionsCount: sql`${posts.impressionsCount} + 1` })
      .where(inArray(posts.id, postIds));
  }

  async getFeed(
    currentUserId: string | undefined,
    tab: 'for_you' | 'following',
    page: number,
    limit: number
  ): Promise<{ posts: (PostWithUser & { feedSection: string })[]; hasMore: boolean }> {
    const likedPostIds = currentUserId ? await this.getUserLikedPostIds(currentUserId) : new Set<number>();

    const now = Date.now();

    const scorePost = (p: Post) => {
      const hoursAgo = (now - new Date(p.createdAt!).getTime()) / (1000 * 60 * 60);
      const recencyBoost = Math.max(0, 48 - hoursAgo);
      return (p.likesCount ?? 0) * 2 + (p.commentsCount ?? 0) * 3 + recencyBoost;
    };

    if (tab === 'following') {
      if (!currentUserId) return { posts: [], hasMore: false };
      const followedIds = await this.getFollowedUserIds(currentUserId);
      if (followedIds.length === 0) return { posts: [], hasMore: false };

      const allFollowedPosts = await db.select().from(posts)
        .where(inArray(posts.userId, followedIds))
        .orderBy(desc(posts.createdAt));

      const offset = (page - 1) * limit;
      const pagePosts = allFollowedPosts.slice(offset, offset + limit);
      const hasMore = allFollowedPosts.length > offset + limit;

      const result = await Promise.all(pagePosts.map(async p => {
        const user = await this.getUser(p.userId);
        return { ...p, user: user!, hasLiked: likedPostIds.has(p.id), feedSection: 'following' };
      }));
      this.incrementImpressions(result.map(p => p.id)).catch(() => {});
      return { posts: result, hasMore };
    }

    // FOR YOU — fetch all posts and rank in JS (lightweight for small-medium datasets)
    const allPosts = await db.select().from(posts).orderBy(desc(posts.createdAt));

    // Score and classify every post
    const scored = allPosts.map(p => {
      const hoursAgo = (now - new Date(p.createdAt!).getTime()) / (1000 * 60 * 60);
      const score = scorePost(p);
      const isLowImpression = (p.impressionsCount ?? 0) < 10;
      const isRecent = hoursAgo < 72;
      return { p, score, hoursAgo, isLowImpression, isRecent };
    });

    // Separate into pools
    const medianScore = scored.length > 0
      ? scored.slice().sort((a, b) => b.score - a.score)[Math.floor(scored.length * 0.3)]?.score ?? 0
      : 0;

    const trendingPool = scored
      .filter(s => s.score >= medianScore && s.hoursAgo < 24)
      .sort((a, b) => b.score - a.score);

    const discoveryPool = scored
      .filter(s => s.isLowImpression && s.isRecent)
      .sort(() => Math.random() - 0.5); // randomise for fairness

    const recommendedPool = scored
      .filter(s => !trendingPool.includes(s))
      .sort((a, b) => b.score - a.score);

    // Build ranked feed: merge trending + recommended, inject discovery every 5th slot
    const mainFeed = [...trendingPool, ...recommendedPool.filter(s => !trendingPool.includes(s))];
    const seenIds = new Set<number>();
    const ranked: typeof scored = [];
    let discoveryIdx = 0;

    for (let i = 0; i < mainFeed.length; i++) {
      const item = mainFeed[i];
      if (seenIds.has(item.p.id)) continue;
      seenIds.add(item.p.id);

      // Every 5th post → inject a discovery post (if available and not already seen)
      if ((ranked.length + 1) % 5 === 0 && discoveryIdx < discoveryPool.length) {
        while (discoveryIdx < discoveryPool.length && seenIds.has(discoveryPool[discoveryIdx].p.id)) {
          discoveryIdx++;
        }
        if (discoveryIdx < discoveryPool.length) {
          const disc = discoveryPool[discoveryIdx++];
          seenIds.add(disc.p.id);
          ranked.push(disc);
        }
      }

      ranked.push(item);
    }

    // Add any discovery posts not yet included
    for (const d of discoveryPool) {
      if (!seenIds.has(d.p.id)) {
        seenIds.add(d.p.id);
        ranked.push(d);
      }
    }

    // Paginate
    const offset = (page - 1) * limit;
    const pageItems = ranked.slice(offset, offset + limit);
    const hasMore = ranked.length > offset + limit;

    // Assign sections
    const trendingIds = new Set(trendingPool.map(s => s.p.id));
    const discoveryIds = new Set(discoveryPool.map(s => s.p.id));

    const result = await Promise.all(pageItems.map(async ({ p }) => {
      const user = await this.getUser(p.userId);
      const feedSection = trendingIds.has(p.id) ? 'trending' : discoveryIds.has(p.id) ? 'discovery' : 'recommended';
      return { ...p, user: user!, hasLiked: likedPostIds.has(p.id), feedSection };
    }));

    this.incrementImpressions(result.map(p => p.id)).catch(() => {});
    return { posts: result, hasMore };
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
    const allComments = await db.select().from(postComments)
      .where(eq(postComments.postId, postId))
      .orderBy(desc(postComments.createdAt));
    
    const withUser = await Promise.all(allComments.map(async (c) => {
      const user = await this.getUser(c.userId);
      return { ...c, user: user! };
    }));

    // Nest replies
    const commentMap = new Map();
    withUser.forEach(c => commentMap.set(c.id, { ...c, replies: [] }));
    const rootComments: any[] = [];
    
    withUser.forEach(c => {
      if (c.parentId && commentMap.has(c.parentId)) {
        commentMap.get(c.parentId).replies.push(commentMap.get(c.id));
      } else {
        rootComments.push(commentMap.get(c.id));
      }
    });

    return rootComments;
  }

  async createComment(postId: number, userId: string, content: string, parentId?: number): Promise<PostComment> {
    const [created] = await db.insert(postComments).values({ 
      postId, 
      userId, 
      content,
      parentId: parentId || null 
    }).returning();
    const post = await this.getPost(postId);
    const newCount = (post?.commentsCount || 0) + 1;
    await db.update(posts).set({ commentsCount: newCount }).where(eq(posts.id, postId));
    return created;
  }
}

export const storage = new DatabaseStorage();
