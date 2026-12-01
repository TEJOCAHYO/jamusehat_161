const express = require('express');
const path = require('path');
const session = require('express-session');
const logger = require('./middlewares/logger');
const routes = require('./routes');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(session({
  secret: 'jamuku-rahasia-2026',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 1000 * 60 * 60 * 24 }
}));

app.use((req, res, next) => {
  res.locals.currentUser = req.session.user || null;
  next();
});

app.use(logger);
app.use('/', routes);
app.use((req, res) => res.status(404).json({ pesan: 'Halaman tidak ditemukan' }));

module.exports = app;