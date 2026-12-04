const { findUser, findSession } = require("./db");

// The signed-in user for this request, or null. server.js stores the result on req.user.
function currentUser(req) {
  let user;
  if (process.env.DEV_LOGIN) {
    user = findUser(process.env.DEV_LOGIN);
  } else {
    const token = req.cookies.session;
    if (!token) {
      return null;
    }
    user = findSession(token);
  }

  if (user === null) {
    return null;
  }

  // The top page reads the shop from the user.
  req.user = user;
  return user;
}

module.exports = { currentUser };
