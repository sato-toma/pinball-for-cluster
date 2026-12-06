# 2026 Memory Road Trip

Independent Cluster Creator Kit Unity project for the `2026 Memory Road Trip` world.

## Requirements

- Unity `6000.2.6f2`
- Cluster Creator Kit `3.4.0`
- Built-in Render Pipeline

Open this directory as the Unity project. The project keeps its own `Assets`, `Packages`, and `ProjectSettings`; generated Unity folders are excluded by this directory's `.gitignore`.

The Cluster Creator Kit template asset contents are excluded from Git in both Unity projects; their Unity `.meta` files remain tracked. After cloning, run `.\scripts\restore-cluster-template-assets.ps1` from the repository root before opening either project. The script downloads the official template archive only when tracked template assets are missing and does not overwrite existing files or `.meta` files.

The world scene is `Assets/MemoryRoad/Scenes/MemoryRoadTrip.unity`. It was created by copying `PinballMovementPrototype.unity` from the sibling `UnityProject`, then replacing its pinball objects with the Memory Road environment. The original project and scene remain unchanged.

The scenegraph package is resolved from the repository-level `tools/cck-scenegraph-tools` folder. This is shared development tooling; the new project does not depend on the original project's assets or settings.

## Validation

The generated scene, meshes, and materials are stored as project assets; the one-off Editor builder used during authoring is not included.

Preflight checked on 2026-12-06:

- The `cck-scenegraph-tools` World Upload Validator and CCK `VenueValidator` passed.
- CCK generated local AssetBundles for Windows, macOS, iOS, and Android. No upload was sent.
- The project uses the Built-in Render Pipeline and its Memory Road materials use Unity's built-in Standard shader.
- Unity logged a LicensingClient validation/access-token warning, but resolved an active Unity Personal entitlement and completed the builds. It also logged unsupported URP MToon warnings from the imported CCK VRM package; those shaders are not referenced by the Memory Road scene.

Play Mode, visual inspection, and runtime behavior on Cluster have not been verified. Uploading still requires signing in to Cluster and selecting a venue in the CCK window.
