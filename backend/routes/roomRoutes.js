const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
router.get("/api/admin/rooms", roomController.get_api_admin_rooms);
router.post("/api/admin/rooms", roomController.post_api_admin_rooms);
router.put("/api/admin/rooms/:id/toggle-status", roomController.put_api_admin_rooms_id_toggle_status);
router.delete("/api/admin/rooms/:id", roomController.delete_api_admin_rooms_id);
router.get("/api/rooms", roomController.get_api_rooms);
router.post("/api/rooms/book", roomController.post_api_rooms_book);

module.exports = router;
