# Kinwood · Ургийн мод

Run these commands from the repository root to install the integrated frontend and API, then start Kinwood.

```sh
npm ci --prefix urginmod-be
npm ci --prefix kinwood-frontend
npm run kinwood
```

Open [Kinwood](http://localhost:3030). The first run downloads MongoDB for local use. The integrated app uses the API on port 8081. The other frontends and the legacy root server are separate projects.

See the [Kinwood guide](kinwood-frontend/README.md) for account access, tree invitations, and database settings.
