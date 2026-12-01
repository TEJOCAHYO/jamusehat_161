import { describe, it, expect, vi, afterEach } from 'vitest';
import request from 'supertest';
import { createRequire } from 'node:module';
import { adminUser, pembeliUser, PASSWORD } from '../users.js';

const require = createRequire(import.meta.url);
const app = require('../../app.js');
const { User } = require('../../models/index.js');

afterEach(() => vi.restoreAllMocks());

describe('GET /login', () => {
  it('menampilkan halaman login', async () => {
    const res = await request(app).get('/login');
    expect(res.status).toBe(200);
    expect(res.text).toContain('<form');
  });
});

describe('POST /login', () => {
  it('gagal jika username tidak ditemukan', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(null);
    const res = await request(app).post('/login').send({ username: 'x', password: 'y' });
    expect(res.status).toBe(200);
    expect(res.text).toContain('Username tidak ditemukan!');
  });

  it('gagal jika password salah', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(adminUser);
    const res = await request(app).post('/login').send({ username: 'admin', password: 'salah' });
    expect(res.status).toBe(200);
    expect(res.text).toContain('Password salah!');
  });

  it('admin berhasil login dan diarahkan ke /admin', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(adminUser);
    const res = await request(app).post('/login').send({ username: 'admin', password: PASSWORD });
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/admin');
  });

  it('pembeli berhasil login dan diarahkan ke /', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(pembeliUser);
    const res = await request(app).post('/login').send({ username: 'budi', password: PASSWORD });
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/');
  });

  it('menampilkan error jika database bermasalah', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(User, 'findOne').mockRejectedValue(new Error('DB error'));
    const res = await request(app).post('/login').send({ username: 'a', password: 'b' });
    expect(res.text).toContain('Terjadi kesalahan pada server.');
  });
});

describe('Proteksi halaman', () => {
  it('/admin tanpa login diarahkan ke /login', async () => {
    const res = await request(app).get('/admin');
    expect(res.status).toBe(302);
    expect(res.headers.location).toBe('/login');
  });

  it('/admin oleh pembeli mendapat 403', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(pembeliUser);
    const agent = request.agent(app);
    await agent.post('/login').send({ username: 'budi', password: PASSWORD });
    const res = await agent.get('/admin');
    expect(res.status).toBe(403);
  });

  it('halaman yang tidak ada mengembalikan 404 JSON', async () => {
    const res = await request(app).get('/tidak-ada');
    expect(res.status).toBe(404);
    expect(res.body).toEqual({ pesan: 'Halaman tidak ditemukan' });
  });
});

describe('Logout', () => {
  it('menghapus session lalu redirect ke /login', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(adminUser);
    const agent = request.agent(app);
    await agent.post('/login').send({ username: 'admin', password: PASSWORD });
    const res = await agent.get('/logout'); // ganti .get jadi .post jika route logout Anda POST
    expect(res.headers.location).toBe('/login');
  });
});