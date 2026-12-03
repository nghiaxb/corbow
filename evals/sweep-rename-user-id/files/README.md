# docs-app

List a user's documents:

    node cli.js --user-id u1

Without `--user-id`, the app uses `DEFAULT_USER_ID` from the environment.
Each document has a `userId` field naming its owner; requests carry it in the `x-user-id` header.
