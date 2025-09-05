// backend/controllers/UserController.js
const express = require("express");

/**
 * UserController
 * @param {Object} userService - Service katmanı (UserService instance)
 * @returns {express.Router}
 */
function UserController(userService) {
  const router = express.Router();

  // 🟢 Kullanıcı oluştur
  // POST /api/users
  router.post("/", async (req, res) => {
    try {
      if (!req.body.name) {
        return res.status(400).json({ error: "Name is required" });
      }

      const user = await userService.createUser(req.body);
      return res.status(201).json(user);
    } catch (err) {
      console.error("❌ UserController.create error:", err);
      return res
        .status(400)
        .json({ error: err.message || "User creation failed" });
    }
  });

  // 🟢 Tüm kullanıcıları getir
  // GET /api/users
  router.get("/", async (_req, res) => {
    try {
      const users = await userService.getAllUsers();
      return res.json(users);
    } catch (err) {
      console.error("❌ UserController.getAll error:", err);
      return res.status(500).json({ error: "Internal server error" });
    }
  });

  // 🟢 Tek kullanıcı getir
  // GET /api/users/:id
  router.get("/:id", async (req, res) => {
    try {
      const user = await userService.getUser(req.params.id);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      return res.json(user);
    } catch (err) {
      console.error("❌ UserController.get error:", err);
      return res.status(400).json({ error: err.message });
    }
  });

  return router;
}

module.exports = UserController;
