const { body } = require("express-validator");

const registerValidator = [
  body("name")
    .optional()
    .isString()
    .withMessage("İsim metin olmalı")
    .bail()
    .trim()
    .isLength({ min: 2, max: 64 })
    .withMessage("İsim 2-64 karakter olmalı"),

  body("email")
    .exists({ checkFalsy: true })
    .withMessage("E-posta gerekli")
    .bail()
    .trim()
    .bail()
    .isEmail({
      allow_utf8_local_part: true,
      allow_ip_domain: true,
      require_tld: (process.env.NODE_ENV || "").toLowerCase() === "production",
    })
    .withMessage("Geçerli bir e-posta gir")
    .bail()
    .normalizeEmail({
      gmail_remove_dots: false,
      gmail_remove_subaddress: false,
      outlookdotcom_remove_subaddress: false,
      yahoo_remove_subaddress: false,
      icloud_remove_subaddress: false,
    }),

  body("password")
    .exists({ checkFalsy: true })
    .withMessage("Şifre gerekli")
    .bail()
    .isString()
    .withMessage("Şifre metin olmalı")
    .bail()
    .isLength({ min: 8 })
    .withMessage("Şifre en az 8 karakter olmalı"),

  // passwordConfirm opsiyonel, ama varsa password ile eşit olmalı
  body("passwordConfirm")
    .optional()
    .custom((v, { req }) => {
      if (v && v !== req.body.password) {
        throw new Error("Şifre tekrarı uyuşmuyor");
      }
      return true;
    }),
];

const loginValidator = [
  body("email")
    .exists({ checkFalsy: true })
    .withMessage("E-posta gerekli")
    .bail()
    .isEmail()
    .withMessage("Geçerli bir e-posta gir")
    .bail()
    .normalizeEmail({
      gmail_remove_dots: false,
      gmail_remove_subaddress: false,
      outlookdotcom_remove_subaddress: false,
      yahoo_remove_subaddress: false,
      icloud_remove_subaddress: false,
    }),
  body("password").exists({ checkFalsy: true }).withMessage("Şifre gerekli"),
];

module.exports = { registerValidator, loginValidator };
