function dailySales(orders) {
  const byDay = new Map();
  for (const o of orders) byDay.set(o.day, (byDay.get(o.day) || 0) + o.total);
  return byDay;
}

module.exports = { dailySales };
