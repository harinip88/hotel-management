const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
router.get("/api/admin/menu", menuController.get_api_admin_menu);
router.post("/api/admin/menu", menuController.post_api_admin_menu);
router.put("/api/admin/menu/:id/toggle-availability", menuController.put_api_admin_menu_id_toggle_availability);
router.delete("/api/admin/menu/:id", menuController.delete_api_admin_menu_id);
router.get("/api/menu", menuController.get_api_menu);

module.exports = router;
