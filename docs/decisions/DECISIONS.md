# Architecture Decision Records (ADRs)

## ADR-001: Monorepo Structure with Workspaces

**Status:** Accepted

**Context:**
We need to manage multiple applications (web, server) and shared packages (ui, config, types, utils) in a single repository.

**Decision:**
Use a monorepo structure with npm/yarn workspaces to organize the project. This allows:
- Shared code and type definitions across applications
- Single dependency management
- Consistent tooling and configurations
- Easier refactoring across the codebase

**Consequences:**
- More complex CI/CD pipelines but better code reuse
- Larger initial project setup
- Better developer experience with shared components

---

## ADR-002: Technology Stack Selection

**Status:** Accepted

**Context:**
We need to select technologies for frontend, backend, and database that support streaming capabilities and scale well.

**Decision:**
- **Frontend:** React/Next.js for Server-Side Rendering and best practices
- **Backend:** Node.js with Express for JavaScript code reuse
- **Database:** PostgreSQL for ACID compliance and relational data
- **Redis:** Rate limiting, leased presence, and metadata caching

**Consequences:**
- JavaScript/TypeScript across the stack for developer productivity
- Scalable architecture suitable for streaming workloads
- Good ecosystem and community support

---

## ADR-003: API Versioning Strategy

**Status:** Accepted

**Context:**
The API needs to support multiple versions to ensure backward compatibility during updates.

**Decision:**
Use URL-based versioning (e.g., `/api/v1/...`). Version increments occur when:
- Breaking changes to endpoint structure
- Removal of endpoints
- Significant behavioral changes

Non-breaking changes (new optional fields, new endpoints) don't require version bumps.

**Consequences:**
- Clear versioning path for API evolution
- Easier for clients to migrate at their own pace
- Documentation overhead for maintaining multiple versions

---

## ADR-004: Real-time Features Implementation

**Status:** Accepted

**Context:**
The platform needs real-time features like live comments, notifications, and view count updates.

**Decision:**
Use WebSockets for real-time bidirectional communication. Implement Socket.io for reliability and fallback mechanisms.

**Consequences:**
- Better user experience with real-time updates
- More complex backend architecture
- Increased server resource usage for persistent connections

---

## ADR-005: Browser broadcasting and replay storage

**Status:** Accepted

**Context:**
Creators should be able to start a video broadcast directly from Creator Studio.
Viewers should be able to watch the replay from the creator's profile after the
broadcast ends. The project demo has no managed media subscription.

**Decision:**
Implement browser publishing over WebRTC with MediaMTX. Record media to a
persistent volume and store replay metadata in PostgreSQL. Develop locally
first, then target an Oracle Cloud Always Free VM for the public demo.
See the [browser streaming plan](../architecture/BROWSER_STREAMING.md).

**Consequences:**
- LiveCast owns the creator and viewer experience.
- The host supplies disk space, network capacity, and recording backups.
- The demo targets ten five-minute recordings. Expanding beyond that requires
  measuring storage, delivery, and media processing needs.

---

## ADR-006: Authentication and Authorization

**Status:** Accepted

**Context:**
Need secure authentication and role-based access control.

**Decision:**
- Use JWT (JSON Web Tokens) for stateless authentication
- Implement refresh tokens for extended sessions
- Use role-based access control (RBAC) for permissions

**Consequences:**
- Stateless API easier to scale horizontally
- Need secure token storage on client
- Requires proper token rotation strategy
