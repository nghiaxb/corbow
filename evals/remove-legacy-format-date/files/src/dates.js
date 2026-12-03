const pad = (n) => String(n).padStart(2, "0");

// Legacy US format, replaced by formatDateTime.
function formatDate(d) {
  return `${pad(d.getMonth() + 1)}/${pad(d.getDate())}/${d.getFullYear()}`;
}

function formatDateTime(d, { time = true } = {}) {
  const day = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  return time ? `${day} ${pad(d.getHours())}:${pad(d.getMinutes())}` : day;
}

module.exports = { formatDate, formatDateTime };
