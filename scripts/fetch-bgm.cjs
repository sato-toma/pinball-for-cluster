const fs = require("node:fs");
const path = require("node:path");

const bgmUrl = "https://bgmer.net/wp-content/uploads/2025/05/460_BPM160.mp3";
const repositoryRoot = path.resolve(__dirname, "..");
const outputPath = path.join(
  repositoryRoot,
  "UnityProject",
  "Assets",
  "Project",
  "Bgm",
  "460_BPM160.mp3",
);

async function fetchBgm() {
  if (fs.existsSync(outputPath)) {
    throw new Error(
      `The BGM file already exists at ${path.relative(repositoryRoot, outputPath)}. Remove it first to download a fresh copy.`,
    );
  }

  const response = await fetch(bgmUrl, {
    signal: AbortSignal.timeout(30_000),
  });
  if (!response.ok) {
    throw new Error(
      `Failed to fetch BGM: ${response.status} ${response.statusText}`,
    );
  }

  const audio = Buffer.from(await response.arrayBuffer());
  const hasId3Header =
    audio.length >= 3 && audio.subarray(0, 3).toString("ascii") === "ID3";
  const hasMpegFrameHeader =
    audio.length >= 2 &&
    audio[0] === 0xff &&
    (audio[1] & 0xe0) === 0xe0;
  if (audio.length === 0 || (!hasId3Header && !hasMpegFrameHeader)) {
    throw new Error(`The response from ${bgmUrl} does not look like an MP3 file.`);
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, audio, { flag: "wx" });
  console.log(
    `Fetched BGM to ${path.relative(repositoryRoot, outputPath)} (${audio.length} bytes)`,
  );
}

fetchBgm().catch((error) => {
  console.error("Failed to fetch BGM:", error);
  process.exitCode = 1;
});
