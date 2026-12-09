// Async stand-in for the database client used by admin screens.
const { notes } = require("./store");
async function noteExists(id) { return notes.has(id); }
async function deleteNote(id) { notes.delete(id); }
module.exports = { noteExists, deleteNote };
