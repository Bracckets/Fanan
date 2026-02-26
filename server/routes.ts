import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  // Users
  app.get(api.users.me.path, isAuthenticated, async (req: any, res) => {
    const user = await storage.getUser(req.user.claims.sub);
    res.json(user);
  });

  app.get('/api/users/:id', async (req, res) => {
    const user = await storage.getUser(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.json(user);
  });

  app.patch(api.users.updateProfile.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.users.updateProfile.input.parse(req.body);
      const user = await storage.updateUser(req.user.claims.sub, input);
      res.json(user);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.get(api.users.listArtists.path, async (req, res) => {
    const artists = await storage.getArtists();
    res.json(artists);
  });

  // Posts
  app.get(api.posts.list.path, async (req, res) => {
    const posts = await storage.getPosts();
    // Add hasLiked flag if user is authenticated
    const userId = (req as any).user?.claims?.sub;
    
    if (userId) {
       res.json(posts); // We could enhance this with per-user likes, but basic is fine for now
    } else {
       res.json(posts);
    }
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

  // Commissions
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
    // We need a dummy user to be the artist
    // But Replit Auth handles creation... 
    // We'll create a dummy artist manually for the seed.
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

    await storage.createPost(artist.id, {
      content: "This artwork is really important to me because of one, two, and three, I liked to show that X and Y are vibrant and shown in a good light...",
      imageUrl: "https://images.unsplash.com/photo-1541961017774-22349e4a1262",
    });

    await storage.createPost(artist.id, {
      content: "Another piece exploring nature and contrast. The deep blues really help bring out the foreground elements.",
      imageUrl: "https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5",
    });
  }
}
