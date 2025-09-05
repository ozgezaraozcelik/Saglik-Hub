// routes/userRoutes.js
const express = require("express");
const UserRepository = require("../repositories/UserRepository");
const UserService = require("../services/UserService");
const UserController = require("../controllers/UserController");

// ✅ db parametresi artık gereksiz, mongoose zaten global bağlanıyor
function initUserRoutes() {
  const userRepository = new UserRepository();
  const userService = new UserService(userRepository);
  const userController = UserController(userService);

  const router = express.Router();

  // Tüm user endpointlerini bağla
  router.use("/", userController);

  return router;
}

module.exports = initUserRoutes;
