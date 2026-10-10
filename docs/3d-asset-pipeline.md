# ATHAR local 3D asset pipeline V1

Run from the repository root with Node and pnpm on Windows. This tooling does not modify the ATHAR application, registry or alignment. The approved Treasury is protected from optimization and replacement.

## Files and commands

Keep licensed raw GLBs in `assets-source/petra/` (ignored by Git, never served). Keep provenance records outside public assets. Put only reviewed runtime GLBs in `public/models/petra/`. Generated JSON and text reports go to ignored `asset-reports/3d/`.

```powershell
pnpm asset:3d:inspect assets-source/petra/example.glb
pnpm asset:3d:optimize assets-source/petra/example.glb public/models/petra/example.glb
pnpm asset:3d:optimize assets-source/petra/example.glb public/models/petra/example.glb --preset standard --texture-max 2048 --quality 90
pnpm asset:3d:optimize assets-source/petra/example.glb public/models/petra/example-background.glb --preset background --simplify 0.75 --simplify-error 0.001
pnpm test:asset3d
```

Paths containing spaces must be quoted. Inspection is read-only and prints a summary. Each optimization attempt with valid options writes uniquely named `.txt` and `.json` reports, including failures when the report directory is writable. Invalid command/options fail before an optimization run starts. Exit code 1 means failure.

## Options

| Option | Default | Meaning |
| --- | --- | --- |
| `--preset hero/standard/background` | hero | Texture defaults only; all presets leave simplification disabled. |
| `--texture-max N` | preset | Maximum edge, aspect ratio preserved; 0 disables resizing; integer up to 16384. |
| `--texture-format preserve/webp/png` | preset | Preserve MIME, or convert supported PNG/JPEG/WebP images. No new JPEG conversion because it loses alpha. |
| `--quality N` | preset | Integer 1–100 for lossy encoding; PNG is lossless. Applies when resizing/converting, not unchanged images. |
| `--simplify R` | disabled | Explicit target triangle ratio, strictly between 0 and 1. Target is approximate; topology/error limits may prevent reaching it. |
| `--simplify-error E` | 0.001 | Relative simplification error, greater than 0 and at most 1. |
| `--mode output/candidate` | output | Candidate mode permits outputs in `assets-source/` only with a `.candidate[-label].glb` filename. Source/alias protection remains enforced. |
| `--overwrite` | false | Replace an existing output only after gates pass; never the input or Treasury. |
| `--report-dir PATH` | asset-reports/3d | Report directory, outside `public/`. |

Hero: max 4096, preserve format, quality 95. Standard: max 2048, WebP, quality 90. Background: max 1024, WebP, quality 80. Hero is intended for future close-up landmarks such as Monastery; it is not permission to process the approved Treasury. Texture resizing and WebP encoding can lose detail; review every preset visually.

## Processing and safety

The workflow uses glTF Transform's official Node APIs rather than its general CLI so ATHAR-specific path protection, gates and safe output promotion surround the transforms. It uses deduplication of accessors/materials/textures, conservative pruning (retains attributes, solid textures, leaves and extras), optional simplification, vertex/index reorder and lossless `EXT_meshopt_compression`. No quantization transform or lossy Meshopt filter is applied. Meshopt codec version 0 keeps compatibility with the current Three/Drei loader; generated-fixture tests decode it with Three's decoder. WebP uses `EXT_texture_webp`, supported by browser image decoding.

Input/output aliases are checked using resolved paths and file identity. Outputs in `assets-source/` require explicit `--mode candidate` and a `.candidate[-label].glb` filename; symlink/directory destinations and Treasury input/output are refused. Existing files require `--overwrite`. A per-output exclusive lock prevents concurrent pipeline runs. Input and destination hashes are checked again before promotion. Validated intended bytes are written into a cryptographically unique per-run staging directory beside the destination. The physical staging GLB is independently read, SHA-256 checked, freshly parsed and decoded with the application Meshopt decoder, structurally checked, fingerprinted and Khronos-validated. Only then is it published on the same filesystem (exclusive link for a new output, rename for explicit replacement). The final destination is independently reopened and passes all the same checks before success is reported. A failed final verification restores and hash-verifies the previous destination, or removes a newly published unverified file. If safe restoration fails, the recovery directory is retained and reported. Owned staging/locks are otherwise cleaned in finally blocks. Local filesystem operations assume other programs do not maliciously race directory changes.

GLB parsing uses NodeIO, with no external buffer/image loading or network access. Unknown extensions, invalid input, unsupported image encodings and Basis/KTX2 textures are refused. Draco-compressed inputs require an unavailable decoder and fail clearly; export an uncompressed GLB first. No source file is rewritten.

Node transforms alone allow an absolute serialization epsilon of `3e-8`; other structural comparisons remain exact and failures report individual field paths and values. Gates reload/decode the result, require renderable scene meshes, compare scene hierarchy/transforms, primitive attribute and morph semantics, material factors/texture bindings, and exact animation/skin data. Triangle counts must match unless simplification was requested. Dedup/prune may reduce unused resources or vertices; differences are reported. Khronos validation runs on both compressed bytes and an uncompressed verification copy. The validator does not decode Meshopt; its unsupported-extension warnings are retained, and the decoded validation plus decoder test provide complementary checks. No validator can establish visual equivalence.

## Reading the report and approving an asset

Reports include file size, reduction (which may be negative), scenes, meshes, primitive POSITION counts, triangle counts, materials, texture dimensions/MIME/slots, animations, skinning, morph targets, extensions, structural differences and validator messages. Vertices/triangles count mesh definitions, not scene instances. Unknown texture dimensions are reported as unknown. A smaller output is not an approval criterion. Technical PASS means the automated gates, including physical staging and final output verification, passed. Reports record run ID, canonical input/output paths, input SHA-256, intended fingerprint/version, staging and final physical SHA-256/fingerprints, settings, both physical validation results and publication/rollback status. Fingerprint v1 hashes decoded hierarchy/transforms, default scene, mesh/primitive structure, all attribute/index accessor bytes and types, material/texture references, image bytes/dimensions/formats, morph/animation/skin data, bounds and counts. Physical SHA-256 also requires exact generated file bytes.

For an experimental output managed entirely by the pipeline:

```powershell
pnpm asset:3d:optimize assets-source/petra/example.raw.glb assets-source/petra/example.candidate.glb --mode candidate --preset hero
```

No external temporary-file copy is required. Physical verification adds full disk reads, decoding and validation, and thus increases processing time and memory use for large assets. It establishes identity at verification time; it cannot prevent later edits by other programs.

Before any asset is added to ATHAR, require:
1. License/provenance review: record source URL/creator, original filename/hash, license, attribution, redistribution/derivative rights and retrieval date. Optimization grants no usage rights.
2. Visual review: compare raw and candidate in a glTF viewer at matching cameras; inspect silhouettes, architecture/detail, color/alpha, normal maps, UV seams, all animations/poses and morphs. Keep screenshots and reject artifacts.
3. ATHAR integration review: separately review registry, loader behavior, markers and cinematic framing. This pipeline does not integrate an asset.
4. Performance review: measure loading, transfer, decoded memory, frame rate and mobile behavior in ATHAR. Compressed disk size alone is insufficient.

Geographic accuracy, orientation, scale, ground placement and spatial alignment remain separate verification problems. Presets do not verify any of them. The tool reads whole documents/images into memory; very large scans may require substantial RAM. Rare extensions and sophisticated animated simplification need additional fixture and visual review. It does not produce KTX2/GPU-compressed textures or certify browser/device support.

## Next asset: Siq (future work, not performed here)

First verify licensing/provenance, then manually place the authorized raw asset at `assets-source/petra/siq.raw.glb`. Record its SHA-256 (`Get-FileHash ... -Algorithm SHA256`). Run:

```powershell
pnpm asset:3d:inspect assets-source/petra/siq.raw.glb
pnpm asset:3d:optimize assets-source/petra/siq.raw.glb public/models/petra/siq.candidate.glb --preset hero
pnpm asset:3d:inspect public/models/petra/siq.candidate.glb
```

Review reports and raw/candidate visuals. If texture savings are insufficient, create a separate candidate with `--preset standard`; request simplification only after reviewing the unchanged-geometry candidate. Complete all four reviews and geographic verification before a separately authorized ATHAR integration. Do not register a candidate just because it passed technical validation.

Tool references: [glTF Transform](https://gltf-transform.dev/functions), [Meshopt extension](https://gltf-transform.dev/modules/extensions/classes/EXTMeshoptCompression), [Khronos validator](https://github.com/KhronosGroup/glTF-Validator/tree/main/node).
