# The Last Supper

Independent Cluster Creator Kit Unity project for a walkable 3D interpretation of the Last Supper.

## Requirements

- Unity `6000.2.6f2`
- Cluster Creator Kit `3.4.0`
- Built-in Render Pipeline

The planned experience reconstructs the composition of Leonardo da Vinci's *The Last Supper* as a space visitors can walk through and view in 3D. This project currently contains only the Unity and CCK setup; the scene and world assets have not been created yet.

Open this directory as a Unity project. Its `Assets`, `Packages`, and `ProjectSettings` are independent of the sibling projects. The scenegraph package is resolved from the repository-level `tools/cck-scenegraph-tools` folder.

The Cluster Creator Kit template asset contents are excluded from Git; their Unity `.meta` files remain tracked. After cloning, run `.\scripts\restore-cluster-template-assets.ps1` from the repository root before opening this project.
