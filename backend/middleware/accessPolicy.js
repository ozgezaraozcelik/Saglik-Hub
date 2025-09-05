// backend/middleware/accessPolicy.js

const accessPolicy = (requiredPolicies, operator = "or") => {
  return (req, res, next) => {
    const user = req.user;

    if (!user) {
      return res.status(401).send("Yetkisiz erişim");
    }

    const policiesToCheck = Array.isArray(requiredPolicies)
      ? requiredPolicies
      : [requiredPolicies];

    let hasAccess = false;

    if (policiesToCheck.length === 0) {
      hasAccess = true;
    } else {
      if (operator === "and") {
        hasAccess = policiesToCheck.every((policy) =>
          checkPolicy(user, policy)
        );
      } else {
        hasAccess = policiesToCheck.some((policy) => checkPolicy(user, policy));
      }
    }

    if (hasAccess) {
      next();
    } else {
      return res
        .status(403)
        .send("Erişim reddedildi. İlgili içeriğe erişim yetkiniz yok.");
    }
  };
};

const checkPolicy = (user, policy) => {
  switch (policy) {
    case "full-access":
      return user?.premiumLevel === "full";
    case "half-access":
      return user?.premiumLevel === "half" || user?.premiumLevel === "full";
    case "vegan-access":
      return user?.accessToVegan;
    case "exercise-access":
      return user?.accessToExercise;
    case "admin":
      return user?.role === "admin";
    default:
      return false;
  }
};

module.exports = accessPolicy;
