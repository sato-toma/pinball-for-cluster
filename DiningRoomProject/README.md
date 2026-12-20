# Dining Room World

Independent Cluster Creator Kit Unity project for an original, walkable single-room dining experience.

## Requirements

- Unity `6000.2.6f2`
- Cluster Creator Kit `3.4.0`
- Built-in Render Pipeline

The world is a quiet, anime-inspired dining room where visitors can walk around a long table and 13 original seated figures. The current scene includes the room shell, tableware, an entrance SpawnPoint, and the required DespawnHeight. It uses Built-in Standard materials and has no in-world explanatory text.

## Current status

- Open `Assets/DiningRoom.unity` to edit the world.
- Open `Assets/LastSupper/Scenes/DiningRoom_CompositionStudy.unity` to review the unselected perspective-room comparison. It uses a 14 m-wide, 8 m-high room that narrows toward a 10.4 m-wide connected back wall, matching the table width. The walls have five 4 m-high side doors on each side and a solid rear wall with three narrower floor-level windows, above the 3-3-1-3-3 table composition.
- The scene is registered in Build Settings and passes the CCK `VenueValidator` and the repository's `WorldUploadValidator`.
- The figures and environment are Unity primitive-based authored assets; final custom meshes, the planned proximity-triggered table sounds, and Cluster-client verification remain future work.
- Passing the scene validators does not upload or publish the world. Use the CCK world-upload window after reviewing the scene and project in Unity.

## Composition study figure coordinates

The 13 figure roots are grouped `3 / 3 / 1 / 3 / 3` from left to right. Positions are local to `DiningRoom_World/Figures`, with Y fixed at `1.00 m`; yaw is the root rotation around Y.

| Figure | X (m) | Z (m) | Yaw | Pose emphasis |
| --- | ---: | ---: | ---: | --- |
| 01 | -4.78 | 0.42 | -38.0° | Leans from the table end, places the outer hand at the table edge, and reaches the inner hand toward the adjacent place |
| 02 | -4.15 | 1.15 | -18.0° | Sits behind 01 and gestures toward the adjacent group |
| 03 | -3.60 | 0.85 | 8.0° | Raises both hands near the chest |
| 04 | -2.65 | 0.55 | -24.0° | Leans forward and reaches toward the center |
| 05 | -2.10 | 1.15 | -12.0° | Sits behind 04 with both hands raised |
| 06 | -1.50 | 0.70 | 22.0° | Tilts toward 05 and gestures near the chest |
| 07 | 0.00 | 1.30 | 0.0° | Faces forward with both arms spread over the table |
| 08 | 1.50 | 0.70 | -22.0° | Raises one hand and turns toward the center |
| 09 | 2.10 | 1.15 | 12.0° | Opens both arms across the adjacent group |
| 10 | 2.65 | 0.55 | 24.0° | Holds both hands close to the chest |
| 11 | 3.60 | 0.85 | -8.0° | Extends the left arm toward the center |
| 12 | 4.15 | 1.15 | 18.0° | Leans toward 13 with one hand raised |
| 13 | 4.65 | 0.75 | 28.0° | Turns inward and reaches toward the table |

The comparison captures are generated as `Assets/Temp/diningroom-a6-reference-front.png`, `Assets/Temp/diningroom-a6-reference-left.png`, and `Assets/Temp/diningroom-a6-reference-right.png`. They are ignored temporary review files.

Open this directory as a Unity project. Its `Assets`, `Packages`, and `ProjectSettings` are independent of the sibling projects. The scenegraph package is resolved from the repository-level `tools/cck-scenegraph-tools` folder.

The Cluster Creator Kit template asset contents are excluded from Git; their Unity `.meta` files remain tracked. After cloning, run `.\scripts\restore-cluster-template-assets.ps1` from the repository root before opening this project.
