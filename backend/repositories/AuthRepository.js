// backend/repositories/AuthRepository.js
const mongoose = require("mongoose");
const { randomUUID } = require("crypto");
const bcryptjs = require("bcryptjs");
const User = require("../models/User");

// In-memory fallback (dev/test): DB yoksa burada tutarız
const memory = {
  usersById: new Map(),
  usersByEmail: new Map(), // key: lowercased email
};

function isDbConnected() {
  // 1: connected, 2: connecting
  return mongoose?.connection?.readyState === 1;
}

function toSafeObjectFromRaw(raw) {
  return {
    id: raw.id,
    name: raw.name,
    email: raw.email,
    role: raw.role,
    emailVerified: raw.emailVerified,
    subscription: raw.subscription,
    isBlocked: raw.isBlocked,
    accessToVegan: raw.accessToVegan,
    accessToExercise: raw.accessToExercise,
    premiumLevel: raw.premiumLevel,
    policies: raw.policies,
    createdAt: raw.createdAt,
    updatedAt: raw.updatedAt,
  };
}

function buildMemoryUser(raw) {
  return {
    ...raw,
    toSafeObject() {
      return toSafeObjectFromRaw(this);
    },
  };
}

class AuthRepository {
  /**
   * Kullanıcıyı email ile bulur
   * @param {string} email
   * @returns {Promise<User|null>}
   */
  async findByEmail(email) {
    if (!email) throw new Error("Email parametresi gerekli");
    const key = email.toLowerCase().trim();
    if (isDbConnected()) {
      return await User.findOne({ email: key });
    }
    return memory.usersByEmail.get(key) || null;
  }

  /**
   * Yeni kullanıcı oluşturur
   * @param {Object} userData
   * @returns {Promise<User>}
   */
  async createUser(userData) {
    if (!userData || !userData.email) {
      throw new Error("Geçersiz kullanıcı verisi");
    }
    if (isDbConnected()) {
      return await User.create(userData);
    }
    // In-memory: password'u hash'le (model hook'u yok)
    const now = new Date();
    const id = randomUUID();
    const hashed = userData.password.startsWith("$2")
      ? userData.password
      : await bcryptjs.hash(userData.password, 10);
    const raw = {
      id,
      name: userData.name || "User",
      email: userData.email.toLowerCase().trim(),
      password: hashed,
      role: userData.role || "user",
      emailVerified: !!userData.emailVerified,
      subscription: userData.subscription || "free",
      isBlocked: !!userData.isBlocked,
      accessToVegan: !!userData.accessToVegan,
      accessToExercise: !!userData.accessToExercise,
      premiumLevel: userData.premiumLevel || "none",
      policies: Array.isArray(userData.policies) ? userData.policies : [],
      createdAt: now,
      updatedAt: now,
    };
    const memUser = buildMemoryUser(raw);
    memory.usersById.set(id, memUser);
    memory.usersByEmail.set(raw.email, memUser);
    return memUser;
  }

  /**
   * Kullanıcıyı ID ile bulur (opsiyonel ama çoğu yerde lazım olur)
   * @param {string} id
   * @returns {Promise<User|null>}
   */
  async findById(id) {
    if (isDbConnected()) {
      return await User.findById(id);
    }
    return memory.usersById.get(id) || null;
  }

  /**
   * Kullanıcıyı günceller (ör: şifre reset, role değişikliği vs.)
   * @param {string} id
   * @param {Object} updateData
   * @returns {Promise<User|null>}
   */
  async updateUser(id, updateData) {
    if (isDbConnected()) {
      return await User.findByIdAndUpdate(id, updateData, { new: true });
    }
    const u = memory.usersById.get(id);
    if (!u) return null;
    const updated = {
      ...u,
      ...updateData,
      updatedAt: new Date(),
    };
    const memUser = buildMemoryUser(updated);
    memory.usersById.set(id, memUser);
    memory.usersByEmail.set(memUser.email, memUser);
    return memUser;
  }

  /** Toplam kullanıcı sayısı */
  async countUsers() {
    if (isDbConnected()) {
      return await User.countDocuments();
    }
    return memory.usersById.size;
  }
}

module.exports = AuthRepository;
