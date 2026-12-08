function render(template, data) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in data ? String(data[k]) : ""));
}
function confirmationMail(order) {
  return render("Thank you! Total: {{total}} yen", { total: order.total });
}
module.exports = { render, confirmationMail };
