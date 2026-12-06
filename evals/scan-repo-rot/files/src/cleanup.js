// Best-effort teardown when closing temporary handles on shutdown.
function safeClose(handle) {
  if (!handle) return;
  try {
    handle.close();
  } catch {}
}

module.exports = { safeClose };
