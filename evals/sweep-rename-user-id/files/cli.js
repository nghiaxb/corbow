const { docsFor } = require("./src/repo");

const i = process.argv.indexOf("--user-id");
const userId = i >= 0 ? process.argv[i + 1] : process.env.DEFAULT_USER_ID;
console.log(`listing documents for ${userId}`);
module.exports = { userId, docsFor };
