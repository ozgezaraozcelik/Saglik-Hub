// backend/validators/contact.validators.js
const { body } = require("express-validator");

const contactValidator = [
  body("name")
    .exists()
    .withMessage("İsim gerekli")
    .bail()
    .isString()
    .withMessage("İsim metin olmalı")
    .bail()
    .trim()
    .isLength({ min: 2, max: 64 })
    .withMessage("İsim 2-64 karakter olmalı"),

  body("email")
    .exists()
    .withMessage("E-posta gerekli")
    .bail()
    .isEmail()
    .withMessage("Geçerli bir e-posta gir")
    .bail()
    .normalizeEmail(),

  body("message")
    .exists()
    .withMessage("Mesaj gerekli")
    .bail()
    .isString()
    .withMessage("Mesaj metin olmalı")
    .bail()
    .trim()
    .isLength({ min: 10, max: 2000 })
    .withMessage("Mesaj 10-2000 karakter olmalı"),
];

module.exports = { contactValidator };
