const { currentUser } = require("./auth");

const routes = { "/": require("./pages/top") };

// Every request: the signed-in user goes on req.user before the page runs.
function handle(req) {
  req.user = currentUser(req);
  if (!req.user) return { status: 401 };
  const page = routes[req.path];
  return page ? page(req) : { status: 404 };
}

module.exports = { handle };
