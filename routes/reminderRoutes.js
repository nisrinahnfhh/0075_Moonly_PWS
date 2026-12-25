const express = require('express');
const wrap = require('../utils/wrap');
const c = require('../controller/reminderController');

const router = express.Router();

router.get('/', wrap(c.getAll));
router.put('/:id', wrap(c.update));

module.exports = router;