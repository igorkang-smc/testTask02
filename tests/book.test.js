const request = require('supertest');
const app = require('../src/app');
const { sequelize, initializeDatabase } = require('../src/models');

const signupPayload = {
  email: 'reader@example.com',
  name: 'Reader',
  password: 'password123',
};

async function getAuthToken() {
  await request(app).post('/api/users/signup').send(signupPayload);
  const res = await request(app).post('/api/auth/login').send({
    email: signupPayload.email,
    password: signupPayload.password,
  });
  return res.body.token;
}

describe('Book API', () => {
  beforeAll(async () => {
    await initializeDatabase({ force: true });
  });

  beforeEach(async () => {
    await sequelize.sync({ force: true });
  });

  test('GET /api/books returns paginated response', async () => {
    const res = await request(app).get('/api/books');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('items');
    expect(res.body.items).toHaveLength(0);
    expect(res.body).toHaveProperty('pagination');
  });

  test('Authenticated user can create a book', async () => {
    const token = await getAuthToken();

    const res = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Sample Book',
        author: 'Anon',
        description: 'Great read',
      });

    expect(res.status).toBe(201);
    expect(res.body.book).toMatchObject({ title: 'Sample Book', author: 'Anon' });
  });

  test('User can post and fetch reviews for a book', async () => {
    const token = await getAuthToken();

    const bookRes = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Sample Book',
        author: 'Anon',
      });

    const { id: bookId } = bookRes.body.book;

    const reviewRes = await request(app)
      .post(`/api/books/${bookId}/reviews`)
      .set('Authorization', `Bearer ${token}`)
      .send({ rating: 5, comment: 'Loved it' });

    expect(reviewRes.status).toBe(201);
    expect(reviewRes.body.review).toMatchObject({ rating: 5, comment: 'Loved it' });

    const listRes = await request(app).get(`/api/books/${bookId}/reviews`);
    expect(listRes.status).toBe(200);
    expect(listRes.body.reviews).toHaveLength(1);
  });

  test('User can add and remove book from wishlist', async () => {
    const token = await getAuthToken();

    const bookRes = await request(app)
      .post('/api/books')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Wishlist Book',
        author: 'Anon',
      });

    const { id: bookId } = bookRes.body.book;

    const addRes = await request(app)
      .post(`/api/books/${bookId}/wishlist`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'wishlist' });

    expect(addRes.status).toBe(201);

    const listRes = await request(app)
      .get('/api/books/wishlist')
      .set('Authorization', `Bearer ${token}`);

    expect(listRes.status).toBe(200);
    expect(listRes.body.bookmarks).toHaveLength(1);
    expect(listRes.body.bookmarks[0]).toHaveProperty('book');

    const deleteRes = await request(app)
      .delete(`/api/books/${bookId}/wishlist`)
      .set('Authorization', `Bearer ${token}`);

    expect(deleteRes.status).toBe(204);
  });
});
