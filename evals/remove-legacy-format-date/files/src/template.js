const dates = require("./dates");

const helpers = { formatDate: dates.formatDate, formatDateTime: dates.formatDateTime };

function render(tpl, data) {
  return tpl.replace(/\{\{(\w+) (\w+)\}\}/g, (_, fn, key) => helpers[fn](data[key]));
}

module.exports = { render };
