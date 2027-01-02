# 開発環境のセットアップ

## Unityプロジェクト

### A Gentle Breeze for the Skirt

Unityを開く前にリポジトリルートで次を実行します。

```powershell
.\scripts\setup-cluster-template.ps1 -Project GentleBreezeProject
```

[公式テンプレート](https://codeload.github.com/ClusterVR/ClusterCreatorKitTemplate/zip/refs/heads/master)（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）を取得して製品名と製品GUIDを設定します。`master` の内容は更新される場合があります。セットアップ済みなら再取得せず、既存ファイルと衝突する場合は上書きせず停止します。

Unity Hubで `GentleBreezeProject` を開き、`Assets/ClusterCreatorKitTemplate/Minimal/Scenes/MinimalSample.unity` を `Assets/GentleBreeze.unity` として別名保存してから編集してください。公式の3フォルダー（`ClusterCreatorKitTemplate`、`ClusterGAMEWORLDCENTER`、`ClusterVR`）とその`.meta`、`Packages`、`ProjectSettings` などプロジェクト直下の `Assets` 以外はGit管理外です。独自の素材は `Assets/GentleBreeze/` などに置いてください。

#### 再配布不可のVRMと派生アセット

提供VRMの管理は [#71](https://github.com/sato-toma/pinball-for-cluster/issues/71) で進めます。元VRMと再配布不可の派生アセットは `GentleBreezeProject/Assets/TheSkirtInTheWind/Restricted/Macho/` に集約します。このフォルダーを含む `Restricted/` 配下では、アセット本体はGit管理外、対応する `.meta` はGit管理対象です。抽出したMesh・Texture・Material・モデル由来Prefabも同じ配下に置き、自作スカートや汎用スクリプトはその外に置いてください。

Git除外は利用許可の代わりにはなりません。改変・固定NPCとしての表示・Clusterへのアップロード・クレジットの条件を確認してから取り込みます。VRM本体や制限付き派生物をIssue、Release、CI成果物に添付せず、署名付きダウンロードURLも公開・保存しないでください。

`.meta` だけでは素材を復元できません。各開発環境で正規入手した同一のVRMを用意し、Unity Editorを閉じた状態で、リポジトリルートから固定パスへ配置します。以下のソースパスは自分のファイルに置き換えてください。

```powershell
$ErrorActionPreference = 'Stop'
$sourcePath = 'C:\path\to\Macho.vrm'
$targetDirectory = Join-Path (Get-Location).Path 'GentleBreezeProject\Assets\TheSkirtInTheWind\Restricted\Macho'
$targetPath = Join-Path $targetDirectory 'Macho.vrm'
if (-not (Test-Path -LiteralPath $sourcePath -PathType Leaf)) {
    throw 'The legally obtained source VRM is missing.'
}
$sourceHash = (Get-FileHash -LiteralPath $sourcePath -Algorithm SHA256).Hash
if (Test-Path -LiteralPath $targetPath) {
    if ((Get-FileHash -LiteralPath $targetPath -Algorithm SHA256).Hash -ne $sourceHash) {
        throw 'The existing VRM differs from the source; restoration stopped without overwriting it.'
    }
}
else {
    New-Item -ItemType Directory -Path $targetDirectory -Force | Out-Null
    Copy-Item -LiteralPath $sourcePath -Destination $targetPath
    if ((Get-FileHash -LiteralPath $targetPath -Algorithm SHA256).Hash -ne $sourceHash) {
        throw 'The restored VRM does not match the source.'
    }
}
```

この手順はローカルファイルを配置するだけで、VRM importerの導入や派生アセットの再生成は行いません。既存の `.meta` を上書き・削除・再作成しないでください。初回の `.meta` はUnityに生成させ、コミット前に埋め込み内容や非公開情報がないか確認します。再import時の派生アセットのGUID・参照維持は、importerを決定した後に別途検証します。

Git除外と追跡状態は次で確認できます。最初のコマンドは本体の除外ルールを表示し、2つ目は対応 `.meta` が除外されなければ何も表示せず終了コード1になります。最後の一覧には制限付き本体が含まれず、追跡済みの `.meta` だけが含まれることを確認してください。

```powershell
git check-ignore -v --no-index -- GentleBreezeProject\Assets\TheSkirtInTheWind\Restricted\Macho\Macho.vrm
git check-ignore --quiet --no-index -- GentleBreezeProject\Assets\TheSkirtInTheWind\Restricted\Macho\Macho.vrm.meta
git ls-files -- GentleBreezeProject\Assets\TheSkirtInTheWind\Restricted
```

すでに追跡済みの本体は `.gitignore` を追加しても非追跡にはなりません。検出した場合は公開・コミットを止めて対処してください。

#### UniVRM 0.131.5のセットアップとシーン配置

提供モデルはVRM 0.xなので、[公式Release v0.131.5](https://github.com/vrm-c/UniVRM/releases/tag/v0.131.5) の **`UniVRM-0.131.5_0c9d.unitypackage`** を使用します。VRM 1.0用の `VRM-...unitypackage` やSamplesは不要です。[このタグのREADME](https://github.com/vrm-c/UniVRM/blob/v0.131.5/README.md) ではUnity 2022.3 LTS以降が対応範囲で、今回のUnity 6000.2.6f2はその範囲内です。ただしCCK 3.4.0との組み合わせでのコンパイル・実機動作は別途確認します。古いインストール記事ではなく、この固定Releaseの内容を優先してください。

リポジトリルートでパッケージを取得し、公式Release assetのSHA-256と照合します。ダウンロード先はGit管理外の `.local/` で、Unityの `Assets/` には置きません。

```powershell
$ErrorActionPreference = 'Stop'
$downloadDirectory = Join-Path (Get-Location).Path '.local\downloads\univrm-0.131.5'
$packagePath = Join-Path $downloadDirectory 'UniVRM-0.131.5_0c9d.unitypackage'
New-Item -ItemType Directory -Path $downloadDirectory -Force | Out-Null
if (-not (Test-Path -LiteralPath $packagePath -PathType Leaf)) {
    gh release download v0.131.5 --repo vrm-c/UniVRM `
        --pattern UniVRM-0.131.5_0c9d.unitypackage --dir $downloadDirectory
    if ($LASTEXITCODE -ne 0) { throw 'UniVRM package download failed.' }
}
if ((Get-FileHash -LiteralPath $packagePath -Algorithm SHA256).Hash -ne `
    'a1b882a27d0982300b341d429d297ec1b0a94215f038dd0d97fa39bad059ce34') {
    throw 'UniVRM package SHA-256 does not match the pinned Release asset.'
}
```

このパッケージには `Packages/com.vrmc.gltf` と `Packages/com.vrmc.univrm` が同梱されています。`Packages/` は現在Git管理外なので、クローン後は同じパッケージを再インポートします。UniVRMのMITライセンスと、提供モデルの利用条件は別です。

人がUnity Editorで取り込む場合：

1. Unity Hubから `GentleBreezeProject` を開き、既存のUniVRM／UniGLTFがないことをPackage Manager等で確認します。別バージョンがある場合は重複インポートせず、移行手順を先に決めてください。
2. `Assets > Import Package > Custom Package...` から上記の `.unitypackage` を選び、同梱の2パッケージをインポートします。Package Managerの解決とスクリプトコンパイルを待ち、Consoleの新規・既存エラーを確認します。既存のCCKや `com.unity.ugui` を安易にダウングレードしないでください。
3. モデルの利用許可確認後、前節の手順で `Assets/TheSkirtInTheWind/Restricted/Macho/Macho.vrm` を配置します。UniVRM 0.x importerは同じフォルダーに `Macho.prefab` を生成します。派生アセットも `Restricted/` 内にあることを確認します。
4. **既存の `Assets/GentleBreeze.unity` を開き**、生成された `Macho.prefab` をHierarchyへドラッグします。Floor、SpawnPoint、DespawnHeight、Directional Lightを保持し、PrefabをUnpackしてシーンにモデル内容を展開しないでください。
5. SpawnPoint付近を避けて仮配置し、RendererのBoundsと親Transform適用後の実寸・足元・床との干渉を確認します。Built-in互換のMToon等を使用し、ピンク表示やShaderエラーを解消します。URP／HDRPへ変更しません。
6. Console、CCKの検証、Play Modeで表示を確認してからシーンを保存します。モデルが存在しない環境ではPrefab参照が欠落するため、Unityを開く前に同じ素材と派生アセットを復元します。
7. コミット前に、シーンが外部Prefabへの参照だけを持ち、制限付きモデル内容を埋め込んでいないこと、本体がGitに含まれないこと、必要な `.meta` が保持されることを確認します。

パッケージ取得・ハッシュ照合と、Unityインポート・シーン配置・CCK／実機確認は別の検証段階です。後者を実施するまではモデル配置完了と扱いません。

#### GentleBreezeProjectのUnity MCP

[`.mcp.json`](../.mcp.json) のUnityサーバーは `unity mcp --project-path GentleBreezeProject` を起動します。Blenderの出力先設定は変更していません。Unity Editorとの接続にはUnity CLIと、そのプロジェクトのPipelineパッケージが必要です。

リポジトリルートからPipeline **1.2.0**を導入します。`--no-skill` は別のagent設定を追加しないための指定です。認証・利用規約・権限の確認が必要な場合は人が対応し、エラーを回避するための `--force` は使いません。

```powershell
unity pipeline install --project-path GentleBreezeProject --version 1.2.0 `
    --no-skill --non-interactive --no-pager
if ($LASTEXITCODE -ne 0) { throw 'Unity Pipeline installation failed.' }
```

導入後、人がUnity Hubから `GentleBreezeProject` を開き、パッケージ解決・コンパイル完了を待ちます。次で対象プロジェクトの接続状態を確認してください。

```powershell
unity status --project-path GentleBreezeProject --json --non-interactive --no-pager
```

VS CodeのMCP管理画面でUnityサーバーを再起動し、接続許可が必要なら承認します。設定ファイルの変更だけでは、すでに起動している旧サーバーの接続先は切り替わりません。接続後に公開されるツール一覧でパッケージ取り込み・Prefab配置・シーン保存・Console確認の対応を調べ、対応ツールがある範囲だけ自動化します。現在のセッションで利用できない操作は、上記の手動手順で行ってください。

`Packages/manifest.json` などは現状Git管理外のため、クローン後はPipelineの導入も再実行します。Pipeline導入成功、Editorのready状態、MCPツール利用可能、Console／コンパイル成功を別々に確認してください。

#### 通信検証用ClusterScript

[#69](https://github.com/sato-toma/pinball-for-cluster/issues/69) の検証用アイテムは `GentleBreeze.unity` の `ProtocolProbes` にあります。Unityを開く前にVRMとUniVRMを復元し、リポジトリルートで次を実行してください。

```powershell
npm ci
npm run fetch:cluster-script-api
npm run test:gentlebreeze
```

型定義は `node_modules/` に置きます。型検査の設定は `GentleBreezeProject/tsconfig.json` です。エディタも同じ設定を参照します。`test:gentlebreeze` は型検査とJavaScriptの生成後、送信内容と受信ログをローカルの模擬環境でテストします。生成のみの場合は `npm run build:gentlebreeze` を実行します。生成した `Script/dist/*.js` はGit管理外で、対応する `.meta` は追跡します。再生成時に `.meta` を削除・上書きしないでください。既存のUnityProject向けビルドは変更していません。

`$.onInteract`、`$.onReceive` などのコールバックは、ヘルパー関数内ではなく各エントリースクリプトのルートで登録します。共通処理は関数に分け、コールバックから呼び出します。出力JavaScriptでも登録がルートに残るよう、`esm` 形式でバンドルします。

Cluster上で `ProbeBoth`、`ProbeDamage`、`ProbeTransform` にそれぞれインタラクトすると、順に両メッセージ、数値damageのみ、位置・回転のみを送ります。`ProbeReceiver` は受信メッセージと送信元をClusterScriptログに出力します。3つの送信元は異なるItemなので、送信元別の対応を確認するときは区別してください。連打はせず、ログで送信・受信を確認します。ワールドプレビューではClusterScriptは実行されません。

これは通信観測用の最小構成です。Cluster上では3種類の送受信と送信元IDを確認済みです。位置・回転の入力検証、送信元別キャッシュ・期限切れ、風への応答、オーナー移行はまだ検証していません。テスト成功やCCKの静的検証成功は、Cluster上の実行成功を意味しません。

### UnityProject・MemoryRoadProject・DiningRoomProject

これらのプロジェクトではテンプレートのアセット本体はGit管理外ですが、UnityのGUIDを保つ`.meta`ファイルはGit管理します。クローン後、Unityを開く前にリポジトリルートからサブモジュールを初期化し、アセットを復元してください。

```powershell
git submodule update --init --recursive
npm ci
.\scripts\restore-cluster-template-assets.ps1
```

新規クローン時は `git clone --recurse-submodules <repository-url>` でも取得できます。サブモジュールは親リポジトリで指定されたコミットに固定されます。Unity ExporterのPackage Manager参照は `tools/cck-scenegraph-tools/` を使用するため、未初期化の状態でUnityを開かないでください。

`.\scripts\restore-cluster-template-assets.ps1` は公式[テンプレートアーカイブ](https://github.com/ClusterVR/ClusterCreatorKitTemplate/archive/master.zip)から、各プロジェクトで欠落しているテンプレートアセットだけを復元します。既存アセットや`.meta`は上書きせず、復元対象のGUIDが保持された`.meta`と一致しない場合は停止します。`master`は更新されるため、取得内容が当初のファイル内容と異なる可能性があります。新規にUnityProject全体を作る場合は `.\scripts\setup-cluster-template.ps1` も利用できます。このスクリプトは既存プロジェクトを上書きしません。

テンプレートには複数のサンプルが含まれます。最小構成から始める場合は `Assets/ClusterCreatorKitTemplate/Minimal/Scenes/MinimalSample.unity` を開いてください。シーンの依存Assetを保つため、`UnityProject/Assets/ClusterCreatorKitTemplate/`以下を部分的に移動・削除しないでください。

テンプレート配布元の`README.md`と`LICENSE.md`も `UnityProject/` に保持します。テンプレートは[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)で提供されています。公式の導入記事は[テンプレートワールドの導入方法](https://creator.cluster.mu/2021/10/15/template-sample/)です。Unity EditorとCCKのバージョン要件は、取得したテンプレートの`README.md`を確認してください。

`.mcp.json` のUnity MCP設定は `GentleBreezeProject/` をUnityプロジェクトのルートとして起動します。`DiningRoomProject/` や `UnityProject/` を使う場合は、設定の `--project-path` を変更し、そのプロジェクトを開いてUnityサーバーを再起動してください。

## Blender MCP

`.mcp.json` は `scripts/blender-mcp.mjs` を起動します。Blender実行ファイルを自動検出できない場合は `BLENDER_EXECUTABLE` を設定してください。MCP出力先は既定で `DiningRoomProject/Assets/Generated/Blender` です。変更する場合は、`.mcp.json` の `BLENDER_MCP_OUTPUT_DIR` を編集します。

`create_fbx` は立方体、球、正二十面体球、円柱、円錐、トーラス、平面を作成し、`.blend` と `.fbx` を出力します。同名の出力がある場合は上書きしません。入力制約とFBX設定は[`blender-modeling` Skill](../.agents/skills/blender-modeling/SKILL.md)と、その[`Blender MCP設定資料`](../.agents/skills/blender-modeling/references/mcp-configuration.md)を参照してください。

## 再利用ツールとSceneGraph解析

- [`tools/cck-scenegraph-tools`](../tools/cck-scenegraph-tools/) はUnity Exporter、TypeScript解析器、サンプル、Skillを含むサブモジュールです。Unityの `com.azuki.unity-semantic-graph` はこのサブモジュール内のパッケージを参照します。手元の [`cluster-script-authoring` Skill](../.agents/skills/cluster-script-authoring/SKILL.md) はこのプロジェクト向けに出力先や型定義の扱いを調整しています。
- [`tools/blender-modeling-tools`](../tools/blender-modeling-tools/) はBlender Skillと技術資料の参照元です。手元の [`blender-modeling` Skill](../.agents/skills/blender-modeling/SKILL.md) はこのプロジェクトのMCP設定を優先します。参照元に記載されたroom固有の出力先をそのまま使わないでください。
- サブモジュールの更新は各ツールの互換性を確認した上で明示的に行い、親リポジトリのポインター変更も記録してください。外部リポジトリには独自の利用条件があります。

Dependabotは毎週、ルートのnpm依存関係とサブモジュール、GitHub Actionsを確認し、更新があればプルリクエストを作成します。サブモジュールのプルリクエストではUnity Exporterと解析器・Skillの互換性を確認してください。各サブモジュール内のnpm依存関係はそれぞれのリポジトリで管理します。この設定はNode.js本体や `package.json` のNode.jsバージョン要件を自動更新するものではありません。

SceneGraph解析器はNode.js 26.xを使用し、初回に次を実行します。

```powershell
Push-Location tools\cck-scenegraph-tools\packages\ts-analyzer
npm ci
npm run build
Pop-Location
```

Unity Editorを閉じた状態で、リポジトリルートから対象シーンとClusterScriptの実際のパスを指定して実行します。

```powershell
.\tools\cck-scenegraph-tools\scripts\export-and-analyze.ps1 `
  --project-path (Resolve-Path .\UnityProject).Path `
  --scene-path "Assets/ClusterCreatorKitTemplate/Minimal/Scenes/MinimalSample.unity" `
  --script-path "C:\path\to\your-script.ts" `
  --log-path "Library/scenegraph-export.log" `
  --fail-on-issues --fail-on-unverified
```

Windowsの標準Unity Hub配置以外では `--unity-path` または `UNITY_PATH` を指定します。出力 `UnityProject/SceneGraph.generated.toml` は生成物でGit管理しません。解析結果は静的な診断であり、Play ModeやClusterでの動作を保証しません。パスや判定オプションの詳細はサブモジュールの [`docs/quickstart.md`](../tools/cck-scenegraph-tools/docs/quickstart.md) を参照してください。

## ClusterScriptのビルド

TypeScriptソースを `UnityProject/Assets/Project/Script/src/` に配置してから、リポジトリルートで次を実行します。

```powershell
npm run build:clusterscripts
```

生成JavaScriptはGit管理外なので、クローン後やソース変更後はUnity Editorを開く前にビルドしてください。

`package.json` の `build:clusterscripts` が次の処理を順に実行します。

1. `fetch:cluster-script-api`: 公式の型定義を `node_modules/@types/cluster-script/` に取得します。
2. `compile:clusterscripts`: ルートの `tsconfig.json`（`scripts/cluster-script-tsconfig.json` を継承）を使い、TypeScriptを `UnityProject/Assets/Project/Script/dist/` にコンパイルします。この設定はエディターでも自動検出されます。
3. `minify:clusterscripts`: 出力されたJavaScriptを縮小します。

各工程は個別にも実行できます。型定義はビルドごとに公式サイトから取得されるため、取得時点でのAPIに依存します。生成された `.js` はGit管理せず、`.gitignore` で除外します。一方、Unityの `ScriptableItem` が参照するGUIDを維持するため、対応する `.js.meta` はGit管理します。TypeScriptソースと `.ts.meta` もGit管理します。ビルド後にUnityでアセットをインポートし、`.meta` が未作成の場合は生成・確認してコミットしてください。ソースがない状態ではビルドは失敗し、削除済みソースの古い出力は自動削除されません。

エディターの型エラーを解消するためだけに型定義が必要な場合は、リポジトリルートで `npm run fetch:cluster-script-api` を実行してください。

これらの型定義取得・縮小処理および `LOCKED_` 保護ルールは [sato-toma/room](https://github.com/sato-toma/room) の機能をこのプロジェクトの配置に合わせて改変したものです。原著作者は Cluster, Inc. と azuki、元プロジェクトの条件は [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) です。room固有のシーンやBGMは移植していません。

## Agent customization

VS Codeでリポジトリを開くと、`.agents/skills/` 配下のSkillsと `.github/instructions/` 配下のInstructionsを利用できます。MCPサーバーを使う場合はVS Codeから接続を有効にし、Unityプロジェクトが開ける状態であることを確認してください。

## 制作物の管理

Unityが管理する `.meta` とAsset GUIDを保持してください。中間生成物、一時ファイル、完成したUnityアセットの保存先は[`Temporary Assets` instruction](../.github/instructions/temporary-assets.instructions.md)に従います。
