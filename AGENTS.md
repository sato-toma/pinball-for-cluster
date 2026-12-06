# Repository-wide agent instructions

All AI coding agents working in this repository must read and follow this file before making changes or commits. Follow applicable tool-specific instructions as well.

## Language

- Write commit messages, including subjects and bodies, in English.
- Write source-code comments in English. Keep user-facing text in the language already used by the relevant feature.

## Commits

- Use concise commit messages that describe the repository changes.
- Do not add `Co-authored-by` trailers or unrelated metadata unless the user explicitly requests them.

## 3D Geometry

- When creating or editing Unity or Blender geometry, check rendered surfaces in world space after applying the full parent transform and mesh bounds.
- Avoid unintended coplanar or intersecting surfaces. When an overlap causes interference, separate the surfaces by at least 0.01 Unity units; preserve intentional structural contacts that do not cause visible interference.
- Verify the resulting bounds or mesh surfaces after adjusting geometry. Do not shift every structural contact indiscriminately.
