## netgym – Baseball Players App

### Tech
- **Frontend**: React + TypeScript + Chakra UI
- **Backend**: Node.js + TypeScript (Express)
- **Database**: Postgres
- **LLM**: GitHub Models (via `GITHUB_TOKEN`)

### Local development (Docker Compose)
1. Create an env file:
   - Copy `env.example` to `.env`
   - Set `GITHUB_TOKEN` to a GitHub Personal Access Token with `read:models` scope
   - (Optional) set `GITHUB_MODELS_MODEL`

2. Ensure Docker permissions:
   - If `docker compose` fails with “permission denied” on `/var/run/docker.sock`, add your user to the `docker` group or run via `sudo`.

3. Start the stack:

```bash
docker compose up --build
```

4. Open the UI:
   - Web: `http://localhost:3000`
   - API: `http://localhost:4000/health`

### What you can do
- **Sort** players by Hits or HR
- **Click** a player to see details
  - View **User** and **LLM** descriptions (User is shown by default when present)
- **Edit stats** (updates Postgres; LLM description will regenerate automatically when stats change)
- **Edit user description** (free-text; always preserved as “latest user version”)

