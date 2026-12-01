const router = require('express').Router();
const home = require('../controllers/homeController');
const { wajibPembeli } = require('../middlewares/authRole');

router.get('/', wajibPembeli, home.index);

module.exports = router;
