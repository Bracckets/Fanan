import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { sendOtp, checkOtp } from "./twilio";
import { isValidUsernameFormat, isReserved } from "./username";

const SITE_URL = "https://fanan.replit.app";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  // Dynamic sitemap
  app.get('/sitemap.xml', async (_req, res) => {
    try {
      const allUsers = await storage.getAllUsers();
      const usersWithHandles = allUsers.filter(u => u.username);

      const staticPages = [
        { loc: `${SITE_URL}/`, changefreq: "daily", priority: "1.0" },
        { loc: `${SITE_URL}/search`, changefreq: "hourly", priority: "0.9" },
        { loc: `${SITE_URL}/terms`, changefreq: "monthly", priority: "0.5" },
      ];

      const profilePages = usersWithHandles.map(u => ({
        loc: `${SITE_URL}/${u.username}`,
        changefreq: "weekly",
        priority: "0.7",
      }));

      const allPages = [...staticPages, ...profilePages];
      const urlEntries = allPages.map(p =>
        `  <url>\n    <loc>${p.loc}</loc>\n    <changefreq>${p.changefreq}</changefreq>\n    <priority>${p.priority}</priority>\n  </url>`
      ).join("\n");

      const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urlEntries}\n</urlset>`;
      res.set("Content-Type", "application/xml").send(xml);
    } catch {
      res.status(500).send("Error generating sitemap");
    }
  });

  // Users — specific routes MUST come before /:id
  app.get(api.users.me.path, isAuthenticated, async (req: any, res) => {
    const user = await storage.getUser(req.user.claims.sub);
    res.json(user);
  });

  app.patch(api.users.updateProfile.path, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const input = api.users.updateProfile.input.parse(req.body);

      if (input.username !== undefined) {
        const handle = input.username;
        if (!isValidUsernameFormat(handle)) {
          return res.status(400).json({ message: "Handle must be 3–20 chars, letters, numbers and underscores only." });
        }
        if (isReserved(handle.toLowerCase())) {
          return res.status(400).json({ message: "That handle is reserved." });
        }
        const available = await storage.isUsernameAvailable(handle, userId);
        if (!available) {
          return res.status(400).json({ message: "Handle is already taken." });
        }
      }

      const user = await storage.updateUser(userId, input);
      res.json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get('/api/users', async (req, res) => {
    const allUsers = await storage.getAllUsers();
    res.json(allUsers);
  });

  app.get(api.users.listArtists.path, async (req, res) => {
    const artists = await storage.getArtists();
    res.json(artists);
  });

  app.get('/api/users/check-username', async (req: any, res) => {
    const handle = (req.query.handle as string || "");
    if (!handle) return res.status(400).json({ available: false, reason: "No handle provided" });
    if (!isValidUsernameFormat(handle)) return res.json({ available: false, reason: "invalid_format" });
    if (isReserved(handle.toLowerCase())) return res.json({ available: false, reason: "reserved" });
    const userId = req.user?.claims?.sub;
    const available = await storage.isUsernameAvailable(handle, userId);
    res.json({ available });
  });

  app.patch('/api/users/magnum-opus', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { postId } = req.body;
      const post = postId != null ? await storage.getPost(Number(postId)) : null;
      if (postId != null && (!post || post.userId !== userId)) {
        return res.status(403).json({ message: "You can only pin your own posts" });
      }
      const updated = await storage.setMagnumOpus(userId, postId ?? null);
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Failed to set magnum opus" });
    }
  });

  app.get('/api/users/by-username/:username', async (req, res) => {
    const user = await storage.getUserByUsername(req.params.username);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  });

  // Follow routes — before /:id
  app.post('/api/users/:id/follow', isAuthenticated, async (req: any, res) => {
    try {
      const result = await storage.toggleFollow(req.user.claims.sub, req.params.id);
      res.json(result);
    } catch (err) {
      res.status(500).json({ message: "Failed to toggle follow" });
    }
  });

  app.get('/api/users/:id/follow-status', isAuthenticated, async (req: any, res) => {
    const isFollowing = await storage.isFollowing(req.user.claims.sub, req.params.id);
    const followersCount = await storage.getFollowersCount(req.params.id);
    const followingCount = await storage.getFollowingCount(req.params.id);
    res.json({ isFollowing, followersCount, followingCount });
  });

  app.get('/api/users/:id/followers', isAuthenticated, async (req: any, res) => {
    try {
      const list = await storage.getFollowersList(req.params.id);
      const currentUserId = req.user.claims.sub;
      const withStatus = await Promise.all(list.map(async (u) => ({
        ...u,
        isFollowing: await storage.isFollowing(currentUserId, u.id),
      })));
      res.json(withStatus);
    } catch (err) {
      res.status(500).json({ message: "Failed to get followers" });
    }
  });

  app.get('/api/users/:id/following', isAuthenticated, async (req: any, res) => {
    try {
      const list = await storage.getFollowingList(req.params.id);
      const currentUserId = req.user.claims.sub;
      const withStatus = await Promise.all(list.map(async (u) => ({
        ...u,
        isFollowing: await storage.isFollowing(currentUserId, u.id),
      })));
      res.json(withStatus);
    } catch (err) {
      res.status(500).json({ message: "Failed to get following" });
    }
  });

  // Generic /:id route LAST among user routes
  app.get('/api/users/:id', async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  });

  // Phone verification routes
  app.post('/api/verify/send', isAuthenticated, async (req: any, res) => {
    try {
      const { phoneNumber } = z.object({ phoneNumber: z.string().min(5) }).parse(req.body);
      await sendOtp(phoneNumber);
      res.json({ success: true });
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to send OTP" });
    }
  });

  app.post('/api/verify/check', isAuthenticated, async (req: any, res) => {
    try {
      const { phoneNumber, code } = z.object({ phoneNumber: z.string(), code: z.string().length(6) }).parse(req.body);
      const status = await checkOtp(phoneNumber, code);
      if (status === "approved") {
        const user = await storage.updateUserPhone(req.user.claims.sub, phoneNumber, true);
        res.json({ success: true, status, user });
      } else {
        res.status(400).json({ success: false, status, message: "Invalid or expired code" });
      }
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to verify code" });
    }
  });

  // Posts — ranked feed (must come before /api/posts/:id)
  app.get(api.posts.feed.path, async (req, res) => {
    const userId = (req as any).user?.claims?.sub;
    const tab = (req.query.tab === 'following' ? 'following' : 'for_you') as 'for_you' | 'following';
    const page = Math.max(1, parseInt(req.query.page as string) || 1);
    const limit = Math.min(20, parseInt(req.query.limit as string) || 12);
    const result = await storage.getFeed(userId, tab, page, limit);
    res.json({ ...result, page });
  });

  // Posts
  app.get(api.posts.list.path, async (req, res) => {
    const userId = (req as any).user?.claims?.sub;
    const posts = await storage.getPosts(userId);
    res.json(posts);
  });

  app.get(api.posts.get.path, async (req, res) => {
    const post = await storage.getPost(Number(req.params.id));
    if (!post) {
      return res.status(404).json({ message: "Not found" });
    }
    res.json(post);
  });

  app.post(api.posts.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.posts.create.input.parse(req.body);
      const post = await storage.createPost(req.user.claims.sub, input);
      res.status(201).json(post);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.post(api.posts.like.path, isAuthenticated, async (req: any, res) => {
    try {
      const result = await storage.toggleLike(req.user.claims.sub, Number(req.params.id));
      res.json(result);
    } catch (err) {
      res.status(404).json({ message: "Not found" });
    }
  });

  app.get(api.posts.comments.path, async (req, res) => {
    const comments = await storage.getComments(Number(req.params.id));
    res.json(comments);
  });

  app.post(api.posts.addComment.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.posts.addComment.input.parse(req.body);
      const comment = await storage.createComment(Number(req.params.id), req.user.claims.sub, input.content);
      res.status(201).json(comment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Commissions — core CRUD
  app.get(api.commissions.list.path, isAuthenticated, async (req: any, res) => {
    const commissions = await storage.getCommissions(req.user.claims.sub);
    res.json(commissions);
  });

  app.get(api.commissions.get.path, isAuthenticated, async (req: any, res) => {
    const commission = await storage.getCommission(Number(req.params.id));
    if (!commission) return res.status(404).json({ message: "Not found" });
    res.json(commission);
  });

  app.post(api.commissions.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.commissions.create.input.parse(req.body);
      if (req.user.claims.sub === input.artistId) {
        return res.status(400).json({ message: "You cannot commission yourself." });
      }
      const artist = await storage.getUser(input.artistId);
      if (artist && artist.minCommissionPrice && input.budget < artist.minCommissionPrice) {
        return res.status(400).json({ message: `Minimum budget for this artist is $${artist.minCommissionPrice}` });
      }
      const commission = await storage.createCommission(req.user.claims.sub, input);
      res.status(201).json(commission);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.patch(api.commissions.updateStatus.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.commissions.updateStatus.input.parse(req.body);
      const commission = await storage.updateCommissionStatus(Number(req.params.id), input.status);
      if (!commission) return res.status(404).json({ message: "Not found" });
      res.json(commission);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // Commission workflow — payment
  app.patch('/api/commissions/:id/pay', isAuthenticated, async (req: any, res) => {
    try {
      const commission = await storage.getCommission(Number(req.params.id));
      if (!commission) return res.status(404).json({ message: "Not found" });
      if (commission.clientId !== req.user.claims.sub) return res.status(403).json({ message: "Forbidden" });
      if (commission.status !== 'accepted') return res.status(400).json({ message: "Commission must be accepted before payment" });
      if (commission.paymentStatus !== 'unpaid') return res.status(400).json({ message: "Already paid" });

      const updated = await storage.updateCommissionFields(Number(req.params.id), {
        paymentStatus: 'in_escrow'
      });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Failed to process payment" });
    }
  });

  // Commission workflow — artist updates progress stage
  app.patch('/api/commissions/:id/stage', isAuthenticated, async (req: any, res) => {
    try {
      const { stage } = z.object({ stage: z.enum(['sketch', 'lineart', 'color', 'final']) }).parse(req.body);
      const commission = await storage.getCommission(Number(req.params.id));
      if (!commission) return res.status(404).json({ message: "Not found" });
      if (commission.artistId !== req.user.claims.sub) return res.status(403).json({ message: "Forbidden" });
      if (commission.paymentStatus !== 'in_escrow') return res.status(400).json({ message: "Payment required before starting work" });

      const updated = await storage.updateCommissionFields(Number(req.params.id), { stage });
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Failed to update stage" });
    }
  });

  // Commission workflow — artist delivers final work
  app.patch('/api/commissions/:id/deliver', isAuthenticated, async (req: any, res) => {
    try {
      const { deliveryUrl } = z.object({ deliveryUrl: z.string().min(1) }).parse(req.body);
      const commission = await storage.getCommission(Number(req.params.id));
      if (!commission) return res.status(404).json({ message: "Not found" });
      if (commission.artistId !== req.user.claims.sub) return res.status(403).json({ message: "Forbidden" });
      if (commission.paymentStatus !== 'in_escrow') return res.status(400).json({ message: "Payment required" });

      const updated = await storage.updateCommissionFields(Number(req.params.id), {
        deliveryUrl,
        deliveredAt: new Date(),
        status: 'completed',
        stage: 'final',
      });
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      res.status(500).json({ message: "Failed to deliver" });
    }
  });

  // Commission workflow — client approves delivery (releases payment)
  app.patch('/api/commissions/:id/approve', isAuthenticated, async (req: any, res) => {
    try {
      const commission = await storage.getCommission(Number(req.params.id));
      if (!commission) return res.status(404).json({ message: "Not found" });
      if (commission.clientId !== req.user.claims.sub) return res.status(403).json({ message: "Forbidden" });
      if (!commission.deliveryUrl) return res.status(400).json({ message: "No delivery to approve" });

      const updated = await storage.updateCommissionFields(Number(req.params.id), {
        paymentStatus: 'released',
        approvedAt: new Date(),
      });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Failed to approve" });
    }
  });

  // Commission workflow — client requests revision
  app.patch('/api/commissions/:id/revise', isAuthenticated, async (req: any, res) => {
    try {
      const commission = await storage.getCommission(Number(req.params.id));
      if (!commission) return res.status(404).json({ message: "Not found" });
      if (commission.clientId !== req.user.claims.sub) return res.status(403).json({ message: "Forbidden" });
      if (!commission.deliveryUrl) return res.status(400).json({ message: "No delivery to revise" });

      const revisionsAllowed = commission.revisions ?? 3;
      const revisionsUsed = commission.revisionsUsed ?? 0;
      if (revisionsUsed >= revisionsAllowed) {
        return res.status(400).json({ message: "No revisions remaining" });
      }

      const updated = await storage.updateCommissionFields(Number(req.params.id), {
        deliveryUrl: null,
        deliveredAt: null,
        status: 'accepted',
        revisionsUsed: revisionsUsed + 1,
        stage: 'sketch',
      });
      res.json(updated);
    } catch (err) {
      res.status(500).json({ message: "Failed to request revision" });
    }
  });

  // Messages
  app.get(api.commissions.messages.path, isAuthenticated, async (req: any, res) => {
    const messages = await storage.getMessages(Number(req.params.id));
    res.json(messages);
  });

  app.post(api.commissions.sendMessage.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.commissions.sendMessage.input.parse(req.body);
      const message = await storage.createMessage({
        ...input,
        commissionId: Number(req.params.id),
        senderId: req.user.claims.sub
      });
      res.status(201).json(message);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const posts = await storage.getPosts();
  if (posts.length === 0) {
    const { db } = await import("./db");
    const { users } = await import("@shared/schema");
    const [artist] = await db.insert(users).values({
      email: "artist@example.com",
      firstName: "Ahmed",
      lastName: "Showaikan",
      profileImageUrl: "https://images.unsplash.com/photo-1599566150163-29194dcaad36",
      isArtist: true,
      bio: "Digital artist creating vibrant scenes.",
    }).returning();

    // 1 image
    await storage.createPost(artist.id, {
      content: "This artwork is really important to me — I liked to show vibrant colors in a good light.",
      imageUrl: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&q=80",
      imageUrls: ["https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&q=80"],
    });

    // 2 images
    await storage.createPost(artist.id, {
      content: "Exploring nature and contrast — a diptych.",
      imageUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80",
      imageUrls: [
        "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?w=800&q=80",
        "https://images.unsplash.com/photo-1547826039-bfc35e0f1ea8?w=800&q=80",
      ],
    });

    // 3 images
    await storage.createPost(artist.id, {
      content: "A series of three — telling one story across panels.",
      imageUrl: "https://images.unsplash.com/photo-1501472312651-726afe119ff1?w=800&q=80",
      imageUrls: [
        "https://images.unsplash.com/photo-1501472312651-726afe119ff1?w=800&q=80",
        "https://images.unsplash.com/photo-1519074002996-a69e7ac46a42?w=800&q=80",
        "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&q=80",
      ],
    });

    // 4 images
    await storage.createPost(artist.id, {
      content: "Four pieces from my latest collection — scroll to see them all.",
      imageUrl: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=800&q=80",
      imageUrls: [
        "https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=800&q=80",
        "https://images.unsplash.com/photo-1504204267155-aaad8e81290d?w=800&q=80",
        "https://images.unsplash.com/photo-1554080353-a576cf803bda?w=800&q=80",
        "https://images.unsplash.com/photo-1452457807411-4979b707c5be?w=800&q=80",
      ],
    });
  }
}
