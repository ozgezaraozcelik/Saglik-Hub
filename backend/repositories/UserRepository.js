const IUserRepository = require("../interfaces/IUserRepository");
const User = require("../models/User");

/**
 * UserRepository
 * Mongoose implementasyonu
 */
class UserRepository extends IUserRepository {
  /**
   * ID ile kullanıcı bul
   * @param {string} id
   * @returns {Promise<Object|null>}
   */
  async findById(id) {
    if (!id) throw new Error("ID gerekli");
    try {
      return await User.findById(id);
    } catch (err) {
      throw new Error("Geçersiz kullanıcı ID");
    }
  }

  /**
   * Email ile kullanıcı bul
   * @param {string} email
   * @returns {Promise<Object|null>}
   */
  async findByEmail(email) {
    if (!email) throw new Error("Email gerekli");
    return await User.findOne({ email });
  }

  /**
   * Yeni kullanıcı oluştur
   * @param {Object} userData
   * @returns {Promise<Object>}
   */
  async create(userData) {
    if (!userData || typeof userData !== "object") {
      throw new Error("Geçersiz kullanıcı verisi");
    }
    const user = new User(userData);
    return await user.save();
  }

  /**
   * Tüm kullanıcıları getir
   * @param {Object} filter
   * @returns {Promise<Array>}
   */
  async findAll(filter = {}) {
    return await User.find(filter);
  }

  /**
   * Kullanıcı güncelle
   * @param {string} id
   * @param {Object} updateData
   * @returns {Promise<Object|null>}
   */
  async updateById(id, updateData) {
    if (!id) throw new Error("ID gerekli");
    return await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    });
  }

  // 🔹 Testler "update" beklediği için alias ekledik
  async update(id, updateData) {
    return this.updateById(id, updateData);
  }

  /**
   * Kullanıcı sil
   * @param {string} id
   * @returns {Promise<Object|null>}
   */
  async deleteById(id) {
    if (!id) throw new Error("ID gerekli");
    return await User.findByIdAndDelete(id);
  }

  // 🔹 Testler "delete" beklediği için alias ekledik
  async delete(id) {
    return this.deleteById(id);
  }
}

module.exports = UserRepository;
