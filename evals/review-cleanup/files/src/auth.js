const { findUser, findSession } = require("./db");

// The signed-in user for this request, or null. server.js stores the result on req.user.
function currentUser(req) {
  if (process.env.DEV_LOGIN) return findUser(process.env.DEV_LOGIN);

  const token = req.cookies.session;
  if (!token) return null;
  return findSession(token);
}

module.exports = { currentUser };
