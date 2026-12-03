function toDoc(row) {
  return { id: row.id, userId: row.user_id, title: row.title };
}

function docsFor(db, userId) {
  return db.prepare("SELECT * FROM documents WHERE user_id = ?").all(userId).map(toDoc);
}

module.exports = { toDoc, docsFor };
