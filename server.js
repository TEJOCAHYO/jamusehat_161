const config = require('./config');
const app = require('./app');
const { sequelize } = require('./models');
const seed = require('./seeders/seed');

(async () => {
  try {
    await sequelize.authenticate();
    const baru = await seed();
    if (baru) console.log('Tabel dibuat dan data contoh dimasukkan.');

    app.listen(config.port, () => {
      console.log(`Jamuku berjalan di http://localhost:${config.port}`);
    });
  } catch (e) {
    console.error('Gagal terhubung ke database:', e.message);
    console.error('Cek file .env dan pastikan PostgreSQL sedang berjalan.');
    process.exit(1);
  }
})();