/**
 * IUserService
 * Service katmanı için interface tanımı
 */
class IUserService {
  async createUser(_userData) {
    throw new Error("createUser not implemented");
  }

  async getUser(_id) {
    throw new Error("getUser not implemented");
  }

  async getAllUsers() {
    throw new Error("getAllUsers not implemented");
  }

  async updateUser(_id, _updateData) {
    throw new Error("updateUser not implemented");
  }

  async deleteUser(_id) {
    throw new Error("deleteUser not implemented");
  }
}

module.exports = IUserService;
