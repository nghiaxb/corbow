const db = require("./db");

// Admin screen: delete a note. Two admins deleting the same note at the same
// moment can both pass the exists() check; the second delete then removes nothing.
async function deleteNote(id) {
  if (!(await db.noteExists(id))) throw new Error("no such note");
  await db.deleteNote(id);
}
module.exports = { deleteNote };
