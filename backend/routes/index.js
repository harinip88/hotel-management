const express = require('express');
const router = express.Router();

router.use('/', require('./userRoutes'));
router.use('/', require('./roomRoutes'));
router.use('/', require('./menuRoutes'));
router.use('/', require('./restaurantRoutes'));
router.use('/', require('./commonRoutes'));

module.exports = router;
