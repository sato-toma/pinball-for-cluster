const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const path = require("node:path");

const bgmUrl = "https://bgmer.net/wp-content/uploads/2025/04/449_BPM120.mp3";
const repositoryRoot = path.resolve(__dirname, "..");
const outputPath = path.join(
  repositoryRoot,
  "MemoryRoadProject",
  "Assets",
  "MemoryRoad",
  "Audio",
  "BGM",
  "449_BPM120.mp3",
);

async function fetchBgm() {
  if (fs.existsSync(outputPath)) {
    console.log(
      `Memory Road BGM already exists at ${path.relative(repositoryRoot, outputPath)}.`,
    );
    return;
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  const downloadPath = `${outputPath}.${process.pid}.download`;

  try {
    const curlCommand = process.platform === "win32" ? "curl.exe" : "curl";
    const result = spawnSync(
      curlCommand,
      [
        "--fail",
        "--location",
        "--silent",
        "--show-error",
        "--max-time",
        "30",
        "--output",
        downloadPath,
        bgmUrl,
      ],
      { encoding: "utf8" },
    );
    if (result.error) {
      throw result.error;
    }
    if (result.status !== 0) {
      throw new Error(
        `BGM download failed with curl exit code ${result.status}: ${result.stderr.trim()}`,
      );
    }

    const audio = fs.readFileSync(downloadPath);
    const hasId3Header =
      audio.length >= 3 && audio.subarray(0, 3).toString("ascii") === "ID3";
    const hasMpegFrameHeader =
      audio.length >= 2 &&
      audio[0] === 0xff &&
      (audio[1] & 0xe0) === 0xe0;
    if (audio.length === 0 || (!hasId3Header && !hasMpegFrameHeader)) {
      throw new Error(`The response from ${bgmUrl} does not look like an MP3 file.`);
    }

    try {
      fs.linkSync(downloadPath, outputPath);
    } catch (error) {
      if (error.code === "EEXIST") {
        console.log(
          `Memory Road BGM already exists at ${path.relative(repositoryRoot, outputPath)}.`,
        );
        return;
      }
      throw error;
    }

    console.log(
      `Fetched Memory Road BGM to ${path.relative(repositoryRoot, outputPath)} (${audio.length} bytes).`,
    );
  } finally {
    fs.rmSync(downloadPath, { force: true });
  }
}

fetchBgm().catch((error) => {
  console.error("Failed to fetch Memory Road BGM:", error);
  process.exitCode = 1;
});
