// Learning-only identity. Replace with JWT authentication in production.
module.exports = function demoUser(req, res, next) {
  req.user = { id: "demo-user-001" };
  next();
};
