# OpenZFS Capacity Planner: standalone multi-pool port

`dist/` is the ready-to-serve planner. Upload its contents to any HTTPS static host.
There is no ChatGPT account, Site, backend, or API dependency. To test locally,
open a terminal in this folder and run `python -m http.server 8000 --directory dist`,
then open http://localhost:8000/. Do not double-click index.html: browsers may
block local ES modules. Use HTTPS in production so browsers allow secure-context
APIs such as `crypto.randomUUID()`.

## Source and rebuild

Use Node.js 22.13+ and npm:

```sh
npm ci
npm test
npm run build
```

Deploy the contents of `dist/` (not the repository root). Both asset paths
are relative so the same build works on a subdomain root or a static subdirectory.
The source is in `app/`; the dependencies and build are pinned by the lockfile.

## Provenance and validation

Adapted from the owner’s Nov 20, 2026 engineering handoff for live Sites v10,
commit `291b936a1a8fb2fc28c848fb4514d5e14c3a49d7`. The handoff’s seven
embedded files matched their recorded SHA-256 hashes. This is a static port of
the matching client source and styles, not a recovered copy of the full Sites
repository. The calculation function is byte-for-byte unchanged, and the
version-1 JSON envelope is unchanged. Vite replaces the previous hosting layer.
The PNG exporter skips fills on outline-only rectangles.

- Automated tests cover the default, three modeled block sizes, independent
  RAIDZ2/RAIDZ1 pools, and empty/incomplete layouts.
- Chrome preview verified adding hardware and pools, importing
  `tests/dual-pool.json`, the 48.87 TiB combined result and 24 assigned bays,
  saving JSON, and downloading physical bay-map SVG and PNG.
- Print styles are included. A final print/PDF dialog was not exercised in this
  environment. The older single-pool GitHub implementation is not included.

This is an engineering estimate, not a certification of capacity. The Record
size selector models uniform data blocks for parity and padding; OpenZFS’s
internal RAIDZ accounting deflation reference uses a fixed 128 KiB block.
Validate final sizing on a representative pool and target OpenZFS release.
The carried-over importer does not fully validate arbitrary JSON; use plans
from trusted sources. Review any bay over-allocation warnings on screen
before using exported figures, since the graphics do not carry every warning.
