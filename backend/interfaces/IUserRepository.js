/**
 * IUserRepository
 * Repository katmanı için interface tanımı
 */
class IUserRepository {
  async findById(_id) {
    throw new Error("findById not implemented");
  }

  async findByEmail(_email) {
    throw new Error("findByEmail not implemented");
  }

  async create(_userData) {
    throw new Error("create not implemented");
  }

  async findAll(_filter = {}) {
    throw new Error("findAll not implemented");
  }

  async updateById(_id, _updateData) {
    throw new Error("updateById not implemented");
  }

  async deleteById(_id) {
    throw new Error("deleteById not implemented");
  }
}

module.exports = IUserRepository;
