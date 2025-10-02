const swaggerSpec = {
  openapi: '3.0.3',
  info: {
    title: 'Online Book Service API',
    version: '1.0.0',
    description: 'REST API for browsing books, managing wishlists, and submitting reviews.',
  },
  servers: [
    {
      url: '/api',
      description: 'API base path',
    },
  ],
  components: {
    securitySchemes: {
      bearerAuth: {
        type: 'http',
        scheme: 'bearer',
        bearerFormat: 'JWT',
      },
    },
    schemas: {
      User: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          email: { type: 'string', format: 'email' },
          name: { type: 'string' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Book: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          title: { type: 'string' },
          author: { type: 'string' },
          description: { type: 'string' },
          publishedYear: { type: 'integer' },
          isbn: { type: 'string' },
          coverImageUrl: { type: 'string', format: 'uri' },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      Review: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          comment: { type: 'string' },
          userId: { type: 'integer' },
          bookId: { type: 'integer' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      Bookmark: {
        type: 'object',
        properties: {
          id: { type: 'integer' },
          bookId: { type: 'integer' },
          userId: { type: 'integer' },
          status: { type: 'string', enum: ['wishlist', 'reading', 'finished'] },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
          book: { $ref: '#/components/schemas/Book' },
        },
      },
      SignupRequest: {
        type: 'object',
        required: ['email', 'name', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          name: { type: 'string' },
          password: { type: 'string', minLength: 8 },
        },
      },
      LoginRequest: {
        type: 'object',
        required: ['email', 'password'],
        properties: {
          email: { type: 'string', format: 'email' },
          password: { type: 'string' },
        },
      },
      BookRequest: {
        type: 'object',
        required: ['title', 'author'],
        properties: {
          title: { type: 'string' },
          author: { type: 'string' },
          description: { type: 'string' },
          publishedYear: { type: 'integer' },
          isbn: { type: 'string' },
          coverImageUrl: { type: 'string', format: 'uri' },
        },
      },
      ReviewRequest: {
        type: 'object',
        required: ['rating'],
        properties: {
          rating: { type: 'integer', minimum: 1, maximum: 5 },
          comment: { type: 'string' },
        },
      },
      WishlistRequest: {
        type: 'object',
        properties: {
          status: { type: 'string', enum: ['wishlist', 'reading', 'finished'] },
        },
      },
    },
  },
  paths: {
    '/health': {
      get: {
        summary: 'Health check',
        tags: ['System'],
        responses: {
          200: {
            description: 'Service status',
          },
        },
      },
    },
    '/users/signup': {
      post: {
        summary: 'Sign up a new user',
        tags: ['Users'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/SignupRequest' },
            },
          },
        },
        responses: {
          201: {
            description: 'User created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    user: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          409: { description: 'Email already in use' },
        },
      },
    },
    '/auth/login': {
      post: {
        summary: 'Authenticate user and retrieve JWT',
        tags: ['Auth'],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/LoginRequest' },
            },
          },
        },
        responses: {
          200: {
            description: 'Authentication succeeded',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    token: { type: 'string' },
                    user: { $ref: '#/components/schemas/User' },
                  },
                },
              },
            },
          },
          401: { description: 'Invalid credentials' },
        },
      },
    },
    '/auth/logout': {
      post: {
        summary: 'Invalidate the current JWT',
        tags: ['Auth'],
        security: [{ bearerAuth: [] }],
        responses: {
          200: { description: 'Logged out successfully' },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/books': {
      get: {
        summary: 'List books',
        tags: ['Books'],
        parameters: [
          {
            name: 'page',
            in: 'query',
            schema: { type: 'integer', minimum: 1 },
          },
          {
            name: 'pageSize',
            in: 'query',
            schema: { type: 'integer', minimum: 1, maximum: 50 },
          },
          {
            name: 'search',
            in: 'query',
            schema: { type: 'string' },
          },
        ],
        responses: {
          200: {
            description: 'Paged list of books',
          },
        },
      },
      post: {
        summary: 'Create a book',
        tags: ['Books'],
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/BookRequest' },
            },
          },
        },
        responses: {
          201: {
            description: 'Book created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    book: { $ref: '#/components/schemas/Book' },
                  },
                },
              },
            },
          },
          401: { description: 'Unauthorized' },
        },
      },
    },
    '/books/{bookId}': {
      get: {
        summary: 'Retrieve single book by ID',
        tags: ['Books'],
        parameters: [
          {
            name: 'bookId',
            in: 'path',
            required: true,
            schema: { type: 'integer', minimum: 1 },
          },
        ],
        responses: {
          200: {
            description: 'Book with details',
          },
          404: { description: 'Book not found' },
        },
      },
    },
    '/books/{bookId}/reviews': {
      get: {
        summary: 'List reviews for a book',
        tags: ['Reviews'],
        parameters: [
          {
            name: 'bookId',
            in: 'path',
            required: true,
            schema: { type: 'integer', minimum: 1 },
          },
        ],
        responses: {
          200: {
            description: 'Reviews returned',
          },
        },
      },
      post: {
        summary: 'Submit a review for a book',
        tags: ['Reviews'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'bookId',
            in: 'path',
            required: true,
            schema: { type: 'integer', minimum: 1 },
          },
        ],
        requestBody: {
          required: true,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/ReviewRequest' },
            },
          },
        },
        responses: {
          201: {
            description: 'Review created',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    review: { $ref: '#/components/schemas/Review' },
                  },
                },
              },
            },
          },
          409: { description: 'Duplicate review' },
        },
      },
    },
    '/books/{bookId}/wishlist': {
      post: {
        summary: 'Add or update a book in the wishlist',
        tags: ['Wishlist'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'bookId',
            in: 'path',
            required: true,
            schema: { type: 'integer', minimum: 1 },
          },
        ],
        requestBody: {
          required: false,
          content: {
            'application/json': {
              schema: { $ref: '#/components/schemas/WishlistRequest' },
            },
          },
        },
        responses: {
          201: { description: 'Book added to wishlist' },
          404: { description: 'Book not found' },
        },
      },
      delete: {
        summary: 'Remove a book from the wishlist',
        tags: ['Wishlist'],
        security: [{ bearerAuth: [] }],
        parameters: [
          {
            name: 'bookId',
            in: 'path',
            required: true,
            schema: { type: 'integer', minimum: 1 },
          },
        ],
        responses: {
          204: { description: 'Removed successfully' },
          404: { description: 'Bookmark not found' },
        },
      },
    },
    '/books/wishlist': {
      get: {
        summary: 'List wishlist items for the authenticated user',
        tags: ['Wishlist'],
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: 'Wishlist returned',
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    bookmarks: {
                      type: 'array',
                      items: { $ref: '#/components/schemas/Bookmark' },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  },
};

module.exports = swaggerSpec;
