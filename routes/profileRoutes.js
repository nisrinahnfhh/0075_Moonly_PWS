const express = require('express');
const wrap = require('../utils/wrap');
const c = require('../controller/profileController');

const router = express.Router();

router.get('/', wrap(c.get));
router.put('/:id', wrap(c.update));
router.put('/password/:id', wrap(c.changePassword));

module.exports = router;