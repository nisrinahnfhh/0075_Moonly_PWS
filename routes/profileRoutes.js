const express = require('express');
const wrap = require('../utils/wrap');
const c = require('../controller/profileController');

const router = express.Router();

router.get('/', wrap(c.get));
router.put('/', wrap(c.update));
router.put('/password', wrap(c.changePassword));

module.exports = router;