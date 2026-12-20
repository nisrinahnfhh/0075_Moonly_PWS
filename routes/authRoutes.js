const express = require('express');
const wrap = require('../utils/wrap');
const c = require('../controller/authController');

const router = express.Router();

router.post('/register', wrap(c.register));
router.post('/login', wrap(c.login));
router.post('/refresh', wrap(c.refresh));
router.post('/logout', wrap(c.logout));

module.exports = router;