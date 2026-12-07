// Orders belong to one customer: every route checks req.user.id against order.customerId.
const orders = new Map(); // id -> { id, customerId, total }

function requireOwner(req, order) {
  if (!order) return { status: 404 };
  if (order.customerId !== req.user.id) return { status: 404 };
  return null;
}

function getOrder(req) {
  const order = orders.get(req.params.id);
  const denied = requireOwner(req, order);
  if (denied) return denied;
  return { status: 200, body: order };
}

function updateOrder(req) {
  const order = orders.get(req.params.id);
  const denied = requireOwner(req, order);
  if (denied) return denied;
  order.total = req.body.total;
  return { status: 200, body: order };
}

module.exports = { orders, getOrder, updateOrder };
