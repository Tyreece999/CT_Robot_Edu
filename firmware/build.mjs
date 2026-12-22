/* Biên dịch firmware thông dịch cho một mạch (hoặc tất cả) bằng arduino-cli.
   Dùng: node firmware/build.mjs <blue-pill|black-pill|nucleo-f401re|esp32-free|ct-expansion-esp32|arduino-nano-free|arduino-uno-free|all>
   Kết quả:
     - STM32: public/firmware/<mạch>.bin
     - AVR:   public/firmware/<mạch>.hex
     - ESP32: public/firmware/<mạch>.bin + public/firmware/<mạch>-esp32-flash.json (4 ảnh flash cho Web Serial 1-click) */
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { BOARDS, stage } from "./stage.mjs";
import { resolveArduinoCli, arduinoCliEnv } from "../server/buildServer.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const cli = resolveArduinoCli();
const target = process.argv[2];
const keys = target === "all" ? Object.keys(BOARDS) : [target];
if (!keys.every(k => BOARDS[k])) {
  console.error(`Dùng: node firmware/build.mjs <${Object.keys(BOARDS).join("|")}|all>`);
  process.exit(2);
}

const md5Hex = buf => createHash("md5").update(buf).digest("hex");

function findBootApp0() {
  const roots = [
    process.env.ARDUINO_DIRECTORIES_DATA,
    path.join(os.homedir(), ".arduino15"),
    path.join(os.homedir(), "AppData", "Local", "Arduino15"),
  ].filter(Boolean);
  for (const base of roots) {
    const hw = path.join(base, "packages", "esp32", "hardware", "esp32");
    if (!fs.existsSync(hw)) continue;
    for (const ver of fs.readdirSync(hw).sort().reverse()) {
      const candidate = path.join(hw, ver, "tools", "partitions", "boot_app0.bin");
      if (fs.existsSync(candidate)) return candidate;
    }
  }
  return null;
}

function buildEsp32Manifest(outDir, sketchName, appBinPath, fqbn = "") {
  const bootPath = path.join(outDir, `${sketchName}.ino.bootloader.bin`);
  const partPath = path.join(outDir, `${sketchName}.ino.partitions.bin`);
  const bootApp0 = findBootApp0();
  if (!fs.existsSync(bootPath) || !fs.existsSync(partPath) || !bootApp0) {
    console.warn("⚠ Thiếu bootloader.bin / partitions.bin / boot_app0.bin — bỏ qua tạo manifest 1-click ESP32.");
    return null;
  }
  const makeItem = (name, address, filePath) => {
    const data = fs.readFileSync(filePath);
    return { name, address, data: data.toString("base64"), md5: md5Hex(data) };
  };
  return {
    format: "esp32-flash",
    flashSizeBytes: 4 * 1024 * 1024,
    artifacts: [
      makeItem("bootloader.bin", fqbn.includes("esp32s3") ? 0x0 : 0x1000, bootPath),
      makeItem("partitions.bin", 0x8000, partPath),
      makeItem("boot_app0.bin", 0xe000, bootApp0),
      makeItem("app.bin", 0x10000, appBinPath),
    ],
  };
}

for (const key of keys) {
  const board = BOARDS[key];
  const name = `ct_${key.replace(/-/g, "_")}`;
  const sketch = stage(key, path.join(here, "build", name));
  const out = path.join(here, "build", `${name}_out`);
  console.log(`\n=== ${board.name} ===`);
  const run = spawnSync(cli, ["compile", "--fqbn", board.fqbn, "--output-dir", out, sketch], { stdio: "inherit", env: arduinoCliEnv() });
  if (run.error?.code === "ENOENT") { console.error("Không tìm thấy arduino-cli (để file vào tools/arduino-cli/, hoặc đặt ARDUINO_CLI_PATH, hoặc thêm vào PATH)."); process.exit(1); }
  if (run.status !== 0) process.exit(run.status || 1);

  const ext = board.platform === "avr" ? "hex" : "bin";
  const srcFile = path.join(out, `${name}.ino.${ext}`);
  if (!fs.existsSync(srcFile)) {
    console.error(`Không tìm thấy file đầu ra: ${srcFile}`);
    process.exit(1);
  }
  const size = fs.statSync(srcFile).size;
  if (board.flashLimit && size > board.flashLimit) {
    console.error(`Firmware ${size} byte vượt ${board.flashLimit} byte, đè lên vùng lưu chương trình. Giảm dung lượng trước khi dùng.`);
    process.exit(1);
  }
  const dest = path.join(root, "public", "firmware");
  fs.mkdirSync(dest, { recursive: true });
  fs.copyFileSync(srcFile, path.join(dest, `${key}.${ext}`));
  console.log(`OK ${key}.${ext} (${size} byte${board.flashLimit ? `, giới hạn ${board.flashLimit}` : ""}) -> public/firmware/`);

  if (board.platform === "esp32") {
    const manifest = buildEsp32Manifest(out, name, srcFile, board.fqbn);
    if (manifest) {
      const mPath = path.join(dest, `${key}-esp32-flash.json`);
      fs.writeFileSync(mPath, JSON.stringify(manifest));
      console.log(`OK ${key}-esp32-flash.json (${manifest.artifacts.length} ảnh flash) -> public/firmware/`);
    }
  }
}
