# LiveCast

LiveCast is a project demo for live broadcasts, creator profiles, and replay
viewing. The app currently supports signup, stream drafts and scheduling,
discovery, and live demo rooms with chat and moderation.

The next milestone is [browser streaming and creator replays](docs/architecture/BROWSER_STREAMING.md):
creators go live in Creator Studio, viewers watch in LiveCast, and finished
recordings appear on the creator's profile. The demo targets ten five-minute
recordings on persistent storage, with an Oracle Cloud Always Free VM as the
public hosting option if capacity is available.

## Structure

- **apps/**: Application workspaces
  - `web/`: Frontend application (React/Next.js)
  - `server/`: Backend application (Node.js/Express)
- **packages/**: Shared packages
  - `ui/`: Reusable UI components
- **docs/**: Project documentation

## Getting Started

```bash
# Install dependencies
npm ci

# Build the web application
npm run build

# Start development
npm run dev
```

## Contributing

Please read [CONTRIBUTING.md](./CONTRIBUTING.md) for details on our code of conduct and the process for submitting pull requests.

## Running and deploying LiveCast

Use Node 24 LTS (`nvm install && nvm use`) and install from the repository root with `npm ci`.
See [production operations](docs/operations/PRODUCTION.md) for PostgreSQL/Redis setup, CI,
staging deployment, migration releases, monitoring, and recovery exercises.
