module.exports = function top(req) {
  return { status: 200, body: { greeting: `Welcome, ${req.user.name}` } };
};
