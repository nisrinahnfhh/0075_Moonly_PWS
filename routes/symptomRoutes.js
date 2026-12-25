const express = require('express');
const wrap = require('../utils/wrap');
const c = require('../controller/symptomController');

const router = express.Router();

router.get('/', wrap(c.getAll));
router.get('/:id', wrap(c.getOne));
router.post('/', wrap(c.create));
router.put('/:id', wrap(c.update));
router.delete('/:id', wrap(c.remove));

module.exports = router;