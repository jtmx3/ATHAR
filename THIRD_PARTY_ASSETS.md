# Third-party 3D assets

ATHAR uses third-party archaeological models to illustrate its Petra MVP journey.
ATHAR did not create the original scans or models. This document credits their
creators, records the evidence available for each local file, and identifies
unresolved permissions. It does not assert publisher endorsement or commercial
usage rights.

Record checked: 5 October 2026. Approved application checkpoint:
`2ad7eb622ae20557fef220a9ca37cc188faa0913` on `codex-3d`.

## License and use summary

| ATHAR asset | Production repository path | Exact license status | Local modification status |
| --- | --- | --- | --- |
| Treasury | `public/models/petra/treasury.glb` | **License requires explicit verification from the original distribution record before reuse beyond this prototype.** | Locally prepared Meshopt-compressed derivative for web/MVP presentation; Blender export metadata. Complete source-to-export processing history is not established by the available file metadata. |
| Monastery | `public/models/petra/monastery.glb` | Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0), explicitly recorded in this file | Byte-for-byte copy of the local RAW source; not an optimization candidate |
| Royal Tombs | `public/models/petra/royal-tombs.glb` | Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0), explicitly recorded in this file | Byte-for-byte copy of the local RAW source; rejected/experimental candidates are not the production asset |
| Theatre | `public/models/petra/theatre.glb` | Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0), explicitly recorded in this file | Byte-for-byte copy of the local RAW source |
| Great Temple | `public/models/petra/great-temple.glb` | Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0), explicitly recorded in this file | Byte-for-byte copy of the local RAW source |
| Qasr al-Bint | `public/models/petra/qasr-al-bint.glb` | Creative Commons Attribution-NonCommercial 4.0 International (CC BY-NC 4.0), explicitly recorded in this file | Byte-for-byte copy of the local RAW source; embedded root transform preserved |

Each runtime reference is the corresponding repository-relative public URL
`/models/petra/<asset-name>.glb`; no absolute local filesystem path is needed.
ATHAR performs runtime normalization, prototype placement/orientation and camera
framing for visualization. Those presentation operations do not rewrite these
GLBs and do not confer rights to the original material.

## Treasury

- **ATHAR name:** Treasury.
- **Original model/title:** Al-Khazneh - Petra, Jordan.
- **Creator/publisher:** Global Digital Heritage / GDH-Afrika, as identified in
  the user-supplied original-source record.
- **Original Sketchfab model ID:** `966b88f5768d43ed9ebf4cc726c42f3d`.
- **Original source:** [Al-Khazneh - Petra, Jordan on Sketchfab](https://sketchfab.com/3d-models/al-khazneh-petra-jordan-966b88f5768d43ed9ebf4cc726c42f3d).
- **Additional publisher record:** [Al-Khazneh (The Treasury), Global Digital Heritage](https://gdh.org/model/al-khazneh-the-treasury/).
- **Evidence:** The original-source identification was supplied by the user.
  The GDH publisher page was accessible and identifies the Petra Treasury.
  Direct retrieval of the Sketchfab page returned HTTP 403 during this check.
  The user reports that its model description attributes documentation to GDH,
  using approximately 60 laser scans and 5,500 photographs; these counts were
  not independently confirmed in this check.
- **Exact license:** **License requires explicit verification from the original
  distribution record before reuse beyond this prototype.**
- **Attribution requirement:** Exact license-specific obligations remain
  unverified. Retain the title, identified creator/publisher, source links and
  derivative note; this credit does not substitute for verifying permission.
- **Modification note:** The production GLB uses `EXT_meshopt_compression` and
  records generator `Khronos glTF Blender I/O v5.2.40`, glTF 2.0.
  It is a locally prepared derivative for web/MVP presentation. Original RAW
  input and a complete conversion record were not available in this checkout.
  No additional geometry/texture processing details are asserted.
- **Release/use note:** This record does not establish commercial-use rights,
  redistribution rights or a CC license for Treasury. Verify the exact original
  distribution terms or obtain explicit permission before reuse beyond the
  current prototype. Other GDH models' licenses cannot be applied by association.

## Five assets with individually established CC BY-NC 4.0 records

For each asset below, the production GLB's own `asset.extras` explicitly records
its title, source, author and license. The author field is:

> Global Digital Heritage and GDH-Afrika (https://sketchfab.com/GlobalDigitalHeritage)

The license field is `CC-BY-NC-4.0` with the Creative Commons license URL.
This is file-specific evidence, not a license inferred from another model.
No separate copyright statement was found in these asset metadata records.

| ATHAR name | Original model/title | Original source | Modification / release note |
| --- | --- | --- | --- |
| Monastery | Ad-Deir Monastery, Petra, Jordan | [Sketchfab source](https://sketchfab.com/3d-models/ad-deir-monastery-petra-jordan-b1bb4d6d9bfa4bd2a85621186016734e) | Production matches RAW; retains `KHR_materials_unlit`. Earlier optimization experiments are not this file. Use subject to CC BY-NC 4.0. |
| Royal Tombs | The Royal Tombs - Petra, Jordan | [Sketchfab source](https://sketchfab.com/3d-models/the-royal-tombs-petra-jordan-61213892f70544f192c1d6fa29a19e98) | Production matches RAW; no production simplification/compression experiment was substituted. Use subject to CC BY-NC 4.0. |
| Theatre | The Nabataean Theatre - Petra, Jordan | [Sketchfab source](https://sketchfab.com/3d-models/the-nabataean-theatre-petra-jordan-6ed714dfcfde4045bb15c51c49e1d9ac) | Production matches RAW. Use subject to CC BY-NC 4.0. |
| Great Temple | The Great Temple - Petra, Jordan | [Sketchfab source](https://sketchfab.com/3d-models/the-great-temple-petra-jordan-35ba08e72ed949659f229ac7739d95fb) | Production matches RAW. Use subject to CC BY-NC 4.0. |
| Qasr al-Bint | Qasr al-Bint - Petra, Jordan | [Sketchfab source](https://sketchfab.com/3d-models/qasr-al-bint-petra-jordan-985d1d7fc67a45e5a9e4b641dbc510ed) | Production matches RAW, including embedded root transform. Use subject to CC BY-NC 4.0. |

**Creator/publisher for each of these five:** Global Digital Heritage and
GDH-Afrika, [publisher profile](https://sketchfab.com/GlobalDigitalHeritage).

**License for each of these five:** [Creative Commons Attribution-NonCommercial
4.0 International (CC BY-NC 4.0)](https://creativecommons.org/licenses/by-nc/4.0/).

**Attribution requirement for each:** Credit the supplied creator/attribution
parties, retain supplied source and notices, link the license, and indicate
changes where made, without implying endorsement. Preserve prior modification
indications if supplied. This document supplies title, creator, source, license
and local modification notes for repository packaging; retain it with the assets.

**Release/use note for each:** The license restricts use to NonCommercial
purposes. A hackathon label alone does not establish that any particular use
satisfies this condition. Future commercial/product deployment requires separate
licensing review, suitable permission or appropriately licensed replacement assets.

See the [official license deed](https://creativecommons.org/licenses/by-nc/4.0/)
and [legal code](https://creativecommons.org/licenses/by-nc/4.0/legalcode.en).
These links describe the license's stated terms; this document does not give a
legal conclusion about a particular deployment.

## Product attribution option

ATHAR has an existing footer in `components/layout/site-footer.tsx`; there is
no existing dedicated asset-credits page. A small **3D Asset Credits** link in
that footer could point to an accessible credits page/document containing these
records. This is an option for a separately reviewed change, not an implemented
UI change. A root Markdown file is useful for repository recipients but is not
automatically served by Next.js to website visitors.

For hosted or separately distributed presentations, carry the applicable credit
record into a reasonable accessible location for that distribution. Do not
assume this repository document independently verifies Treasury permissions.

## File identity and integrity

All six files exist and are Git tracked. These identities match the approved
release audit and were checked again during this documentation task.

| Asset | Exact bytes | SHA-256 |
| --- | ---: | --- |
| Treasury | 60,996,832 | `53094F4B504F615C37F967934F6135F829905777525568C810A87036990D8FE9` |
| Monastery | 43,519,244 | `1FEFFDF05EAE23E8F893D1191198A19B733A9834F2FFB033DA14E96E35679BED` |
| Royal Tombs | 129,938,244 | `CD890CCAEB7F72416CC3AF57922D2BF5DDE1A93D6A273FB6972773CD655D75E2` |
| Theatre | 70,811,136 | `6EE45BCB115398A46936551567461AE45779AE003B77EE5C3F3AEE8E3EE855A2` |
| Great Temple | 95,363,192 | `24953D30E790E0F72DA6FA33602D568AF858C0D8E236C19446AF60F6D94CF53D` |
| Qasr al-Bint | 45,913,720 | `CE53AB05FB4E22F0DCC5417D58F75F991DC0DD94E10E493633D38E5C76E3D4F2` |

The five non-Treasury production hashes also equal the corresponding ignored
local RAW source hashes. RAW files and candidates are not required distribution
files and are not added by this task.

## Release-blocker recheck

- **A. Provenance documentation completeness:** The six production assets now
  have records, including an explicit unresolved Treasury license. Documentation
  is complete as a statement of currently established facts; it is not a complete
  permission dossier.
- **B. Exact license certainty:** Established individually from embedded metadata
  for five assets; unresolved for Treasury.
- **C. Technical MVP readiness:** The preceding approved release audit passed
  tests/types/build and asset integrity. This documentation-only task does not
  change those technical results.
- **Current hackathon prototype:** For continued local prototype judging and
  review, classify the remaining Treasury verification item as **P2**: documented
  uncertainty rather than a technical demo blocker. This is a scoped readiness
  assessment, not an assertion that unverified uses are licensed. Package this
  document with any permitted repository review materials.
- **Public asset redistribution / reuse beyond the prototype:** Treasury's
  unverified license remains **P1** until the original terms or permission are
  established. If hackathon packaging includes such redistribution, this gate
  applies; do not treat the P2 local-demo classification as clearance to publish
  the GLB.
- **D. Future commercial-use readiness:** **Not cleared.** Treasury requires
  exact-license verification; the other five CC BY-NC 4.0 models require a
  commercial licensing review, permission or appropriately licensed replacement.
  Attribution alone does not remove the NonCommercial restriction.

No asset, runtime path, renderer configuration, application source, official
data or UI was changed by this documentation task.
