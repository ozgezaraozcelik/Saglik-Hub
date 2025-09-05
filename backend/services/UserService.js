// backend/services/UserService.js
class UserService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  // 🟢 Kullanıcıyı ID ile getir
  async getUser(id) {
    if (!id) {
      throw new Error("Kullanıcı ID gerekli");
    }
    return await this.userRepository.findById(id);
  }

  // 🟢 Yeni kullanıcı oluştur
  async createUser(user) {
    if (!user || !user.email) {
      throw new Error("Geçersiz kullanıcı verisi");
    }
    return await this.userRepository.create(user);
  }

  // 🟢 Kullanıcı güncelle
  async updateUser(id, updates) {
    if (!id) {
      throw new Error("Kullanıcı ID gerekli");
    }
    if (!updates || typeof updates !== "object") {
      throw new Error("Geçersiz güncelleme verisi");
    }
    return await this.userRepository.update(id, updates);
  }

  // 🟢 Kullanıcı sil
  async deleteUser(id) {
    if (!id) {
      throw new Error("Kullanıcı ID gerekli");
    }
    return await this.userRepository.delete(id);
  }
}

module.exports = UserService;
