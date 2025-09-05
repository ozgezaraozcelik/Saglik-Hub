const MockUserService = require("../__mocks__/MockUserService");

describe("MockUserService", () => {
  let service;

  beforeEach(() => {
    service = new MockUserService();
  });

  it("createUser should add and return user", async () => {
    const user = await service.createUser({
      name: "Mock User",
      email: "mock@example.com",
    });

    expect(user).toHaveProperty("_id");
    expect(user.email).toBe("mock@example.com");
  });

  it("getUser should return user by id", async () => {
    const created = await service.createUser({
      name: "Another User",
      email: "another@example.com",
    });

    const found = await service.getUser(created._id);
    expect(found.name).toBe("Another User");
  });

  it("updateUser should update user data", async () => {
    const created = await service.createUser({
      name: "Old Name",
      email: "update@example.com",
    });

    const updated = await service.updateUser(created._id, { name: "New Name" });
    expect(updated.name).toBe("New Name");
  });

  it("deleteUser should remove user", async () => {
    const created = await service.createUser({
      name: "Delete User",
      email: "delete@example.com",
    });

    await service.deleteUser(created._id);
    const found = await service.getUser(created._id);
    expect(found).toBeNull();
  });
});
