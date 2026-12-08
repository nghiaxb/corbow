function render(template, data) {
  return template.replace(/\{\{(\w+)\}\}/g, (_, k) => (k in data ? String(data[k]) : ""));
}
function confirmationMail(order) {
  return render("Thank you! Order {{orderNo}}. Total: {{total}} yen", order);
}
module.exports = { render, confirmationMail };
