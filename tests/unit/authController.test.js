import { describe, it, expect, vi, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { adminUser, pembeliUser, PASSWORD } from '../users.js';

const require = createRequire(import.meta.url);
const { User } = require('../../models');
const auth = require('../../controllers/authController');

const buatRes = () => ({ render: vi.fn(), redirect: vi.fn() });

afterEach(() => vi.restoreAllMocks());

describe('halamanLogin', () => {
  it('menampilkan halaman login jika belum login', () => {
    const res = buatRes();
    auth.halamanLogin({ session: {} }, res);
    expect(res.render).toHaveBeenCalledWith('login', { error: null });
  });

  it('redirect admin yang sudah login ke /admin', () => {
    const res = buatRes();
    auth.halamanLogin({ session: { user: { role: 'admin' } } }, res);
    expect(res.redirect).toHaveBeenCalledWith('/admin');
  });

  it('redirect pembeli yang sudah login ke /', () => {
    const res = buatRes();
    auth.halamanLogin({ session: { user: { role: 'pembeli' } } }, res);
    expect(res.redirect).toHaveBeenCalledWith('/');
  });
});

describe('prosesLogin', () => {
  it('gagal jika username tidak ditemukan', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(null);
    const res = buatRes();
    await auth.prosesLogin({ body: { username: 'x', password: 'y' }, session: {} }, res);
    expect(res.render).toHaveBeenCalledWith('login', { error: 'Username tidak ditemukan!' });
  });

  it('gagal jika password salah', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(adminUser);
    const res = buatRes();
    await auth.prosesLogin({ body: { username: 'admin', password: 'salah' }, session: {} }, res);
    expect(res.render).toHaveBeenCalledWith('login', { error: 'Password salah!' });
  });

  it('admin berhasil login dan diarahkan ke /admin', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(adminUser);
    const req = { body: { username: 'admin', password: PASSWORD }, session: {} };
    const res = buatRes();
    await auth.prosesLogin(req, res);
    expect(req.session.user).toEqual({ id: 1, nama: 'Admin', username: 'admin', role: 'admin' });
    expect(res.redirect).toHaveBeenCalledWith('/admin');
  });

  it('pembeli berhasil login dan diarahkan ke /', async () => {
    vi.spyOn(User, 'findOne').mockResolvedValue(pembeliUser);
    const req = { body: { username: 'budi', password: PASSWORD }, session: {} };
    const res = buatRes();
    await auth.prosesLogin(req, res);
    expect(req.session.user.role).toBe('pembeli');
    expect(res.redirect).toHaveBeenCalledWith('/');
  });

  it('menampilkan pesan error jika database bermasalah', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.spyOn(User, 'findOne').mockRejectedValue(new Error('DB error'));
    const res = buatRes();
    await auth.prosesLogin({ body: { username: 'a', password: 'b' }, session: {} }, res);
    expect(res.render).toHaveBeenCalledWith('login', { error: 'Terjadi kesalahan pada server.' });
  });
});

describe('logout', () => {
  it('menghapus session lalu redirect ke /login', () => {
    const req = { session: { destroy: vi.fn((cb) => cb()) } };
    const res = buatRes();
    auth.logout(req, res);
    expect(req.session.destroy).toHaveBeenCalled();
    expect(res.redirect).toHaveBeenCalledWith('/login');
  });
});