# 2026 Memory Road Trip

Independent Cluster Creator Kit Unity project for the `2026 Memory Road Trip` world.

## Requirements

- Unity `6000.2.6f2`
- Cluster Creator Kit `3.4.0`
- Built-in Render Pipeline

The world uses a Built-in Procedural skybox with a muted blue twilight canopy, a warm horizon and fog, and no visible sun disk. This shared atmosphere lets the seasonal landmarks and August fireworks keep their visual focus.

The world BGM is BGMer's "イロドリストリート" (`449_BPM120.mp3`). BGMer permits use in games; credit is optional under its [terms](https://bgmer.net/terms/). The MP3 is excluded from Git while its Unity `.meta` file is tracked. From the repository root, run `npm run fetch:memory-road-bgm` to retrieve the single file only when it is missing. In the scene, it plays globally on entry through a looping 2D `AudioSource` at volume `0.5`.

Open this directory as the Unity project. The project keeps its own `Assets`, `Packages`, and `ProjectSettings`; generated Unity folders are excluded by this directory's `.gitignore`.

The Cluster Creator Kit template asset contents are excluded from Git in both Unity projects; their Unity `.meta` files remain tracked. After cloning, run `.\scripts\restore-cluster-template-assets.ps1` from the repository root before opening either project. The script downloads the official template archive only when tracked template assets are missing and does not overwrite existing files or `.meta` files.

The world scene is `Assets/MemoryRoad/Scenes/MemoryRoadTrip.unity`. It was created by copying `PinballMovementPrototype.unity` from the sibling `UnityProject`, then replacing its pinball objects with the Memory Road environment. The original project and scene remain unchanged.

The scenegraph package is resolved from the repository-level `tools/cck-scenegraph-tools` folder. This is shared development tooling; the new project does not depend on the original project's assets or settings.

The Friends Cafe includes a small ClusterScript interaction: using its custom ring while another visitor is nearby briefly reveals a second, network-synchronized gold ring. The solo scene remains complete, and the script does not retain player names or visit history.

## Validation

The generated scene, meshes, and materials are stored as project assets; the one-off Editor builder used during authoring is not included.

The initial scene passed preflight on 2026-12-06, before the Friends Cafe echo prototype was added:

- The `cck-scenegraph-tools` World Upload Validator and CCK `VenueValidator` passed.
- CCK generated local AssetBundles for Windows, macOS, iOS, and Android. No upload was sent.
- The project uses the Built-in Render Pipeline and its Memory Road materials use Unity's built-in Standard shader.
- Unity logged a LicensingClient validation/access-token warning, but resolved an active Unity Personal entitlement and completed the builds. It also logged unsupported URP MToon warnings from the imported CCK VRM package; those shaders are not referenced by the Memory Road scene.

The Friends Cafe echo passed JavaScript syntax and serialized scene-reference checks, but the updated scene has not yet been re-imported/exported by Unity or checked with the CCK analyzer. Play Mode, visual inspection, and runtime behavior on Cluster have not been verified. Uploading still requires signing in to Cluster and selecting a venue in the CCK window.
