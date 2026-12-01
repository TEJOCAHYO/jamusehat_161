import bcrypt from 'bcryptjs';

export const PASSWORD = 'rahasia123';
const hash = bcrypt.hashSync(PASSWORD, 10);

export const adminUser = {
  id: 1,
  nama: 'Admin',
  username: 'admin',
  role: 'admin',
  password: hash,
};

export const pembeliUser = {
  id: 2,
  nama: 'Budi',
  username: 'budi',
  role: 'pembeli',
  password: hash,
};