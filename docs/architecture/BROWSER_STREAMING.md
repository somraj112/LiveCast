# Browser streaming and creator replays

This is the plan for the LiveCast project demo. The current app supports creator
drafts and scheduling, discovery, profiles, and live demo rooms with chat.
Browser video capture, live playback, and automatic replay publishing are the
next implementation milestone.

## Creator and viewer flow

1. A signed-in creator opens Creator Studio, creates a draft, and previews their
   camera and microphone in the browser. The browser asks for permission after
   the creator chooses to preview.
2. The creator clicks **Go Live**. The API checks stream ownership and grants a
   short-lived publishing session for that stream. The browser sends media to
   MediaMTX over WebRTC using WHIP.
3. Once the media server confirms the stream is ready, LiveCast marks it **Live**.
   Viewers watch on the LiveCast stream page and use the existing chat.
4. The creator clicks **End Stream** or reaches the five-minute demo limit.
   LiveCast stops publishing and marks the stream **Ended**. A replay appears
   under **Past broadcasts** on the creator profile once the recording is ready.

## Media and database responsibilities

- **Next.js** provides the camera preview, publishing controls, live player,
  and creator profile. The browser uses localhost in development and HTTPS on
  the public demo host. Allow camera and microphone for the studio origin when
  implementing the preview and keep those permissions restricted elsewhere.
- **Express** owns authorization, stream status, publishing credentials,
  callback authentication, and replay availability. The MediaMTX control API
  stays private. Use stream ownership, visibility, and existing ban rules to
  gate access to media and replay URLs.
- **MediaMTX** accepts the browser's WebRTC stream, serves live playback, and
  writes recordings to a mounted directory. Validate browser codec compatibility
  before choosing HLS or WebRTC for live playback. Browser audio and video must
  be playable in the chosen format.
- **PostgreSQL** stores the stream lifecycle and recording metadata, including
  the owning stream, duration, media location, and publication state. The video
  files live on disk. Keep playback unavailable until finalization succeeds.
- **Socket.IO and Redis** continue to support room chat, presence, and existing
  moderation. Handle reconnections and duplicate media callbacks without creating
  multiple replays for one broadcast.

Use new, forward-only migrations for the browser media model. Keep earlier
applied migrations and existing rows intact during the transition.

## Demo storage and hosting

- Start on a Mac with one LiveCast stack, one MediaMTX process, and a recordings
  directory outside the application build output.
- Deploy the same stack on an Oracle Cloud Always Free VM if capacity is available
  in the account's home region. Use persistent disk storage mounted into MediaMTX,
  HTTPS for the site and WebRTC signaling, and the required media networking.
  The existing Compose deployment currently covers the web app and API.
- Budget for **ten recordings of up to five minutes each**. At 4 Mbps total,
  fifty minutes is about 1.5 GB of media before overhead. Use a dedicated
  directory or volume, track its free space, and back up both recordings and
  PostgreSQL. Preserve the volume across container rebuilds and restarts.
- Free VMs can be unavailable or reclaimed when idle. The demo is playable while
  its services are reachable. Keep the local setup available for presentations.

## Acceptance checks for the implementation

- An authorized creator can preview, go live, and stop from Creator Studio.
- A second browser can watch live video and use the existing stream chat.
- A dropped publishing connection settles to a recoverable or ended state.
- After finalization, the same stream is playable from the creator profile.
  Listed replays respect visibility, and failed recordings never display a
  broken play link.
- Ten five-minute recordings survive a service restart. Enforce the planned
  five-minute broadcast limit with clear creator feedback.
- Unauthorized accounts cannot publish, access restricted recordings, or call
  private media service endpoints.

References: [MediaMTX browser publishing](https://mediamtx.org/docs/publish/web-browsers),
[recording](https://mediamtx.org/docs/features/record),
[replay](https://mediamtx.org/docs/features/playback), and
[Oracle Always Free resources](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm).
