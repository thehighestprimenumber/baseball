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
  - Description behavior:
    - If you have a **user description**, it’s shown by default.
    - If you **don’t**, the **LLM description** is shown by default.
- **Edit** player data in the drawer:
  - Click **Edit** to enable editing
  - Change any fields (player name, hits/HR, and any JSON stats)
  - **Save** or **Cancel**
- **Reset** stats back to the system (seeded JSON) values while keeping your user description

### Docs
- **DB ERD**: `docs/db-erd.mmd`
- **Sequence diagram**: `docs/sequence.mmd`

