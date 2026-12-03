function currentUser(req) {
  return { userId: req.headers["x-user-id"] || process.env.DEFAULT_USER_ID, role: "member" };
}

function isOwner(session, doc) {
  return session.userId === doc.userId;
}

module.exports = { currentUser, isOwner };
