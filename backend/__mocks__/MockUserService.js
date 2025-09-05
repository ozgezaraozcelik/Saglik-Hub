// __mocks__/MockUserService.js
const IUserService = require("../interfaces/IUserService");

class MockUserService extends IUserService {
  constructor() {
    super();
    this.users = [];
  }

  async createUser(userData) {
    const newUser = { _id: String(this.users.length + 1), ...userData };
    this.users.push(newUser);
    return newUser;
  }

  async getUser(id) {
    return this.users.find((u) => u._id === id) || null;
  }

  async getAllUsers() {
    return this.users;
  }

  async updateUser(id, updateData) {
    const index = this.users.findIndex((u) => u._id === id);
    if (index === -1) return null;
    this.users[index] = { ...this.users[index], ...updateData };
    return this.users[index];
  }

  async deleteUser(id) {
    const index = this.users.findIndex((u) => u._id === id);
    if (index === -1) return null;
    const deleted = this.users.splice(index, 1);
    return deleted[0];
  }
}

module.exports = MockUserService;
