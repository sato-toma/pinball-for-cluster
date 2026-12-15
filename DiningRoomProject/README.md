# Dining Room World

Independent Cluster Creator Kit Unity project for an original, walkable single-room dining experience.

## Requirements

- Unity `6000.2.6f2`
- Cluster Creator Kit `3.4.0`
- Built-in Render Pipeline

The world is a quiet, anime-inspired dining room where visitors can walk around a long table and 13 original seated figures. The current scene includes the room shell, tableware, an entrance SpawnPoint, and the required DespawnHeight. It uses Built-in Standard materials and has no in-world explanatory text.

## Current status

- Open `Assets/DiningRoom.unity` to edit the world.
- Open `Assets/LastSupper/Scenes/DiningRoom_CompositionStudy.unity` to review the unselected perspective-room comparison. It uses a 14 m-wide, 8 m-high room that narrows toward a 10.4 m-wide connected back wall, matching the table width. The walls have four 4 m-high side doors on each side, three 4 m-high back windows starting 2 m above the floor, and a 3-3-1-3-3 table composition contained inside the room.
- The scene is registered in Build Settings and passes the CCK `VenueValidator` and the repository's `WorldUploadValidator`.
- The figures and environment are Unity primitive-based authored assets; final custom meshes, the planned proximity-triggered table sounds, and Cluster-client verification remain future work.
- Passing the scene validators does not upload or publish the world. Use the CCK world-upload window after reviewing the scene and project in Unity.

Open this directory as a Unity project. Its `Assets`, `Packages`, and `ProjectSettings` are independent of the sibling projects. The scenegraph package is resolved from the repository-level `tools/cck-scenegraph-tools` folder.

The Cluster Creator Kit template asset contents are excluded from Git; their Unity `.meta` files remain tracked. After cloning, run `.\scripts\restore-cluster-template-assets.ps1` from the repository root before opening this project.
