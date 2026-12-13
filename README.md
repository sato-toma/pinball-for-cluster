# pinball-for-cluster

Cluster向け3Dピンボールゲームワールドの開発リポジトリです。Cluster Creator KitのUnityプロジェクトを土台に、Blender/Unity連携、ClusterScriptのビルド・解析、制作ワークフローをまとめています。ゲーム固有のシーンとギミックはこれから追加します。

## 構成

- `UnityProject/`: Cluster Creator Kitテンプレートを含むUnityプロジェクト。ゲーム固有のシーン、Prefab、アセットは `Assets/Project/` に追加します。
- `MemoryRoadProject/`: 独立したClusterワールド「Memory Road」のUnityプロジェクト。
- `LastSupperProject/`: 最後の晩餐を歩いて鑑賞するワールド用の独立したUnityプロジェクト。シーン制作はこれからです。
- `scripts/`: Blender MCPサーバー、ClusterScriptの型取得・ビルド、テンプレートセットアップ。
- `tools/`: SceneGraph/ClusterScript解析ツールとBlender制作資料のGitサブモジュール。
- `.agents/skills/`: Clusterワールド、Blender、ClusterScript制作のAgent Skills。
- `.github/instructions/`: Unity描画設定、Console検証、アセット管理などの共通指示。
- `docs/development-setup.md`: サブモジュール初期化、Unity/Blender、ClusterScript解析・ビルドのセットアップ手順。

Blender MCPの `create_fbx` は基本形状から新しい `.blend` と `.fbx` を生成します。既存のBlenderシーンを編集するツールではありません。

## セットアップ

```powershell
git clone --recurse-submodules https://github.com/sato-toma/pinball-for-cluster.git
cd pinball-for-cluster
npm ci
.\scripts\restore-cluster-template-assets.ps1
```

Unity Editorを開く前に、[開発環境ガイド](./docs/development-setup.md)を確認してください。Cluster Creator Kitテンプレートのアセット本体はGit管理外で、UnityのGUIDを維持する`.meta`は管理対象です。上記スクリプトが必要なアセットだけ公式アーカイブから復元します。プロジェクトはUnity `6000.2.6f2`、Cluster Creator Kit `3.4.0` を基準にしています。UnityテンプレートのMinimal Sampleは `UnityProject/Assets/ClusterCreatorKitTemplate/Minimal/Scenes/MinimalSample.unity` です。

## 開発環境

- Node.js 20以上（SceneGraph解析器はNode.js 26.x）
- Unity EditorとUnity CLI
- Blender（FBX Export APIを利用できるバージョン）

## ライセンスと出典

リポジトリ全体には共通ライセンスを設定していません。`UnityProject/` のCluster Creator Kitテンプレートは同梱の `LICENSE.md` に従い、Gitサブモジュールにはそれぞれの利用条件が適用されます。

ClusterScriptの型取得・縮小処理および `LOCKED_` 保護ルールは [sato-toma/room](https://github.com/sato-toma/room) の機能を本プロジェクト向けに改変したもので、元プロジェクトの条件はCC BY 4.0です。原著作者はCluster, Inc. と azukiです。詳細は[開発環境ガイド](./docs/development-setup.md)を参照してください。
