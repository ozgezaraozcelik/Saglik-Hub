const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");
const UserRepository = require("../repositories/UserRepository");
const UserService = require("../services/UserService");
const User = require("../models/User"); // kendi user modelin

describe("UserService", () => {
  let mongoServer;
  let userRepository;
  let userService;

  beforeAll(async () => {
    // 🚀 In-memory Mongo başlat
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);

    userRepository = new UserRepository();
    userService = new UserService(userRepository);
  });

  afterEach(async () => {
    // her testten sonra verileri temizle
    await User.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  it("createUser should return created user", async () => {
    const user = await userService.createUser({
      name: "Test User",
      email: "test@example.com",
      password: "123456",
    });

    expect(user).toHaveProperty("_id");
    expect(user.email).toBe("test@example.com");
  });

  it("getUser should return user by id", async () => {
    const created = await userService.createUser({
      name: "Fetch User",
      email: "fetch@example.com",
      password: "123456",
    });

    const found = await userService.getUser(created._id);
    expect(found.email).toBe("fetch@example.com");
  });

  it("updateUser should update user data", async () => {
    const created = await userService.createUser({
      name: "Old Name",
      email: "update@example.com",
      password: "123456",
    });

    const updated = await userService.updateUser(created._id, {
      name: "New Name",
    });
    expect(updated.name).toBe("New Name");
  });

  it("deleteUser should remove user", async () => {
    const created = await userService.createUser({
      name: "Delete User",
      email: "delete@example.com",
      password: "123456",
    });

    await userService.deleteUser(created._id);
    const found = await userService.getUser(created._id);
    expect(found).toBeNull();
  });
});
