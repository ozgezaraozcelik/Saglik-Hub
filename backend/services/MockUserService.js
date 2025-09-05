// services/MockUserService.js
const IUserService = require("../interfaces/IUserService");
const { v4: uuidv4 } = require("uuid");

class MockUserService extends IUserService {
  constructor() {
    super();
    this.users = []; // veriler memory'de tutulacak
  }

  async createUser(userData) {
    const newUser = { _id: uuidv4(), ...userData };
    this.users.push(newUser);
    return newUser;
  }

  async getUser(id) {
    return this.users.find((u) => u._id === id) || null;
  }

  async getAllUsers() {
    return this.users;
  }

  async updateUser(id, userData) {
    const index = this.users.findIndex((u) => u._id === id);
    if (index === -1) return null;

    this.users[index] = { ...this.users[index], ...userData };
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
