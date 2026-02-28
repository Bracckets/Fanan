import { z } from 'zod';
import { 
  insertPostSchema, 
  insertCommissionSchema, 
  insertUserSchema
} from './schema';

export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
};

export const api = {
  posts: {
    feed: {
      method: 'GET' as const,
      path: '/api/posts/feed' as const,
      responses: {
        200: z.object({
          posts: z.array(z.any()),
          hasMore: z.boolean(),
          page: z.number(),
        }),
      },
    },
    list: {
      method: 'GET' as const,
      path: '/api/posts' as const,
      responses: {
        200: z.array(z.any()), // returns PostWithUser[]
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/posts/:id' as const,
      responses: {
        200: z.any(), // returns PostWithUser
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/posts' as const,
      input: insertPostSchema,
      responses: {
        201: z.any(), // returns Post
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    like: {
      method: 'POST' as const,
      path: '/api/posts/:id/like' as const,
      responses: {
        200: z.object({ likesCount: z.number(), hasLiked: z.boolean() }),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    comments: {
      method: 'GET' as const,
      path: '/api/posts/:id/comments' as const,
      responses: {
        200: z.array(z.any()), // returns PostCommentWithUser[]
      }
    },
    addComment: {
      method: 'POST' as const,
      path: '/api/posts/:id/comments' as const,
      input: z.object({ content: z.string().min(1) }),
      responses: {
        201: z.any(), // returns PostComment
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      }
    }
  },
  commissions: {
    list: {
      method: 'GET' as const,
      path: '/api/commissions' as const,
      responses: {
        200: z.array(z.any()), // returns CommissionWithUsers[]
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/commissions/:id' as const,
      responses: {
        200: z.any(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      }
    },
    create: {
      method: 'POST' as const,
      path: '/api/commissions' as const,
      input: insertCommissionSchema,
      responses: {
        201: z.any(), // returns Commission
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    updateStatus: {
      method: 'PATCH' as const,
      path: '/api/commissions/:id/status' as const,
      input: z.object({ status: z.enum(["pending", "accepted", "rejected", "completed"]) }),
      responses: {
        200: z.any(), // returns Commission
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    messages: {
      method: 'GET' as const,
      path: '/api/commissions/:id/messages' as const,
      responses: {
        200: z.array(z.any()),
        401: errorSchemas.unauthorized,
      }
    },
    sendMessage: {
      method: 'POST' as const,
      path: '/api/commissions/:id/messages' as const,
      input: z.object({ content: z.string().optional(), attachmentUrl: z.string().optional() }),
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      }
    }
  },
  users: {
    me: {
      method: 'GET' as const,
      path: '/api/users/me' as const,
      responses: {
        200: z.any(), // returns User
        401: errorSchemas.unauthorized,
      },
    },
    updateProfile: {
      method: 'PATCH' as const,
      path: '/api/users/me' as const,
      input: insertUserSchema.partial(),
      responses: {
        200: z.any(), // returns User
        401: errorSchemas.unauthorized,
      },
    },
    listArtists: {
      method: 'GET' as const,
      path: '/api/users/artists' as const,
      responses: {
        200: z.array(z.any()), // returns User[]
      }
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
