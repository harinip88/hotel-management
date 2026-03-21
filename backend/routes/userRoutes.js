const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const multer = require('multer');
const path = require('path');
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '../uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});
const upload = multer({ storage });

router.get("/api/admin/users", userController.get_api_admin_users);
router.delete("/api/admin/users/:id", userController.delete_api_admin_users_id);
router.put("/api/admin/users/:id/password", userController.put_api_admin_users_id_password);
router.post("/api/register", upload.single("idCardImage"), userController.post_api_register);
router.post("/api/login", userController.post_api_login);
router.get("/api/profile/:id", userController.get_api_profile_id);
router.put("/api/profile/:id", upload.single("idCardImage"), userController.put_api_profile_id);

module.exports = router;
