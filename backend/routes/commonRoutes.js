const express = require('express');
const router = express.Router();
const commonController = require('../controllers/commonController');
router.get("/api/bookings/:userId", commonController.get_api_bookings_userId);

module.exports = router;
