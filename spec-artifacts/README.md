# `@openwop/spec-artifacts`

The OpenWOP machine-readable contract as a package (RFC 0168 §D.2; v2 charter Phase 3). Contents are GENERATED from the corpus by `scripts/generate-spec-artifacts.mjs` and committed: `api/v2/` (OpenAPI, AsyncAPI), `api/seams-v2.yaml`, `schemas/v2/`, `spec/v2/**` (the registries: errors, event codemap, declaration, profiles, deprecations, migrations, gaps, path manifests; and the normative v2 prose), and `CORPUS-STAMP.json` — per-file SHA-256 digests plus the corpus commit and tag.

**v2 only from 2.50.0** (RFC 0266 §D). The package ships no v1 file: no flat `schemas/*.schema.json` or `schemas/envelopes/`, no `api/openapi.yaml`, `api/asyncapi.yaml` or `api/grpc/openwop.proto`, no `spec/v1/`. **2.49.16 is the last release that ships them**; a consumer that reads a v1 file pins `@openwop/spec-artifacts@2.49.16` or moves to the `schemas/v2/`, `api/v2/` or `spec/v2/` file. Earlier releases are never unpublished.

`@openwop/openwop-conformance` (2.x) declares this package as an exact-pinned peer dependency and refuses to start when the installed stamp's digests differ from the ones it was built against (`dist/spec-artifacts.lock.json`). One source, no copy: the 1.138.1 drift class cannot recur.

Versioning: tracks the corpus release identity (`spec/v2/release.json`); published on the `openwop-spec-artifacts/vX.Y.Z` tag by `.github/workflows/openwop-publish.yml`; pre-releases go to the npm dist-tag `next`.
