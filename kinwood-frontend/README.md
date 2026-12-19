# Kinwood / Ургийн мод

The integrated app uses Kinwood for the public homepage, the recovered urginmod-fe forms and tree components for the signed-in experience, and urginmod-be for the API.

From the repository root, install both sets of dependencies and run the app.

```sh
npm ci --prefix urginmod-be
npm ci --prefix kinwood-frontend
npm run dev --prefix kinwood-frontend
```

Visit http://localhost:3030. The launcher starts the API on loopback port 8081. Next.js forwards /api requests to it. The old root server on 8080 and the separate urginmod-fe app are unnecessary.

## Local data

Without MONGODB_URI, the development launcher starts a local MongoDB instance. The first run downloads a MongoDB binary. Data and the local signing key persist under urginmod-be/.local, excluded from Git. Use fictional data on shared machines. For a hosted database, provide MONGODB_URI and JWT_SECRET through the environment. Rotate any credentials previously checked into Git.

## Family access

Sign up to create a tree or enter an invitation code. Keep the admin code private. Use the member code for read-only access. The account opens its most recently selected tree at login. Keep invitation codes to switch between trees.

Add the starting family group, then select a person to add a child, parent or sibling. Siblings need a shared parent. The matching panel suggests same-name records within this tree when known birth years agree. Admin decisions are reversible and keep both records.

The standalone HTML is a landing page preview. Authentication and tree tools need the running app.
