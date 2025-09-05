// controllers/contactController.js
const ContactMessage = require("../models/contactMessage.model");

const createContactMessage = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    // Kullanıcı bilgisi
    const user = req.user || null;
    const role = user?.role || "guest";
    const premiumLevel = user?.premiumLevel || "none";

    // Priority kontrolü
    const isPriorityRequested = !!req.body._priority;
    const isEligibleForPriority =
      role === "admin" || premiumLevel === "half" || premiumLevel === "full";

    const priorityActive = isPriorityRequested && isEligibleForPriority;
    const priorityLabel =
      role === "admin"
        ? "ADMIN"
        : premiumLevel === "full"
        ? "FULL"
        : premiumLevel === "half"
        ? "HALF"
        : null;

    // subject zorunlu olduğu için fallback koy
    const finalSubject =
      priorityActive && subject
        ? `[${priorityLabel} PRIORITY] ${subject}`
        : subject || "Destek Talebi";

    // email zorunlu olduğu için fallback koy
    const finalEmail = email || user?.email || "no-reply@example.com";

    const newMessage = new ContactMessage({
      name,
      email: finalEmail,
      subject: finalSubject,
      message,
    });

    await newMessage.save();

    console.log("📨 Yeni mesaj alındı:", {
      from: finalEmail,
      role,
      premiumLevel,
      priority: priorityActive ? priorityLabel : "none",
    });

    return res.status(201).json({
      success: true,
      priority: priorityActive ? priorityLabel : "none",
      message: priorityActive
        ? "Öncelikli destek talebin oluşturuldu."
        : "Mesaj başarıyla gönderildi.",
    });
  } catch (err) {
    console.error("contact.create error:", err);
    return res.status(500).json({ success: false, error: err.message });
  }
};

module.exports = { createContactMessage };
