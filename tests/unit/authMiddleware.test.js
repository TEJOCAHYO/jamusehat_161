import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { wajibLogin, wajibAdmin, wajibPembeli } = require('../../middlewares/authRole');

const buatRes = () => ({
  redirect: vi.fn(),
  status: vi.fn().mockReturnThis(),
  send: vi.fn(),
});

describe('wajibLogin', () => {
  it('redirect ke /login jika belum login', () => {
    const res = buatRes();
    const next = vi.fn();
    wajibLogin({ session: {} }, res, next);
    expect(res.redirect).toHaveBeenCalledWith('/login');
    expect(next).not.toHaveBeenCalled();
  });

  it('lanjut jika sudah login', () => {
    const res = buatRes();
    const next = vi.fn();
    wajibLogin({ session: { user: { role: 'pembeli' } } }, res, next);
    expect(next).toHaveBeenCalled();
  });
});

describe('wajibAdmin', () => {
  it('redirect ke /login jika belum login', () => {
    const res = buatRes();
    const next = vi.fn();
    wajibAdmin({ session: {} }, res, next);
    expect(res.redirect).toHaveBeenCalledWith('/login');
    expect(next).not.toHaveBeenCalled();
  });

  it('403 jika bukan admin', () => {
    const res = buatRes();
    const next = vi.fn();
    wajibAdmin({ session: { user: { role: 'pembeli' } } }, res, next);
    expect(res.status).toHaveBeenCalledWith(403);
    expect(next).not.toHaveBeenCalled();
  });

  it('lanjut jika admin', () => {
    const res = buatRes();
    const next = vi.fn();
    wajibAdmin({ session: { user: { role: 'admin' } } }, res, next);
    expect(next).toHaveBeenCalled();
  });
});

describe('wajibPembeli', () => {
  it('redirect ke /login jika belum login', () => {
    const res = buatRes();
    const next = vi.fn();
    wajibPembeli({ session: {} }, res, next);
    expect(res.redirect).toHaveBeenCalledWith('/login');
  });

  it('admin diarahkan ke /admin', () => {
    const res = buatRes();
    const next = vi.fn();
    wajibPembeli({ session: { user: { role: 'admin' } } }, res, next);
    expect(res.redirect).toHaveBeenCalledWith('/admin');
    expect(next).not.toHaveBeenCalled();
  });

  it('lanjut jika pembeli', () => {
    const res = buatRes();
    const next = vi.fn();
    wajibPembeli({ session: { user: { role: 'pembeli' } } }, res, next);
    expect(next).toHaveBeenCalled();
  });
});