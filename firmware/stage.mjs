/* Dựng thư mục sketch Arduino cho từng mạch từ khai báo mạch của phần mềm.
   Dùng: node firmware/stage.mjs <blue-pill|black-pill|nucleo-f401re|esp32-free|ct-expansion-esp32|arduino-nano-free|arduino-uno-free> [thư mục đích]
   Sinh board_config.h (chân, bảng chân, vùng flash/NVS/EEPROM) rồi chép các header dùng chung. */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import bluePill from "../src/extensions/builtin/stm32BluePill.js";
import blackPill from "../src/extensions/builtin/stm32BlackPill.js";
import nucleo from "../src/extensions/builtin/stm32NucleoF401RE.js";
import { BOARD_IDS, MAX_CODE_BYTES, HEADER_SIZE } from "../src/firmware/bytecode.js";

const here = path.dirname(fileURLToPath(import.meta.url));

export const BOARDS = {
  "blue-pill": {
    platform: "stm32",
    ext: bluePill, name: "Blue Pill",
    fqbn: "STMicroelectronics:stm32:GenF1:pnum=BLUEPILL_F103C8,upload_method=swdMethod",
    // Cổng nối với máy tính: USART1 (PA9/PA10) qua cáp USB-TTL (USB gốc của Blue Pill clone hay lỗi điện trở D+).
    hostSerial: "Serial", btSerialNo: 2, store: { addr: "0x0800F000", capacity: MAX_CODE_BYTES[1] + HEADER_SIZE },
    flashLimit: 0xf000, seedPin: "PA0",
  },
  "black-pill": {
    platform: "stm32",
    ext: blackPill, name: "Black Pill",
    fqbn: "STMicroelectronics:stm32:GenF4:pnum=BLACKPILL_F411CE,usb=CDCgen,xserial=generic,upload_method=dfuMethod",
    hostSerial: "Serial", btSerialNo: 2, store: { addr: "0x08060000", sector: "FLASH_SECTOR_7", capacity: MAX_CODE_BYTES[2] + HEADER_SIZE },
    flashLimit: 0x60000, seedPin: "PA1",
    buttonPin: "PA0",
  },
  "nucleo-f401re": {
    platform: "stm32",
    ext: nucleo, name: "Nucleo-F401RE",
    fqbn: "STMicroelectronics:stm32:Nucleo_64:pnum=NUCLEO_F401RE,upload_method=MassStorage",
    hostSerial: "Serial", btSerialNo: 6, store: { addr: "0x08060000", sector: "FLASH_SECTOR_7", capacity: MAX_CODE_BYTES[3] + HEADER_SIZE },
    flashLimit: 0x60000, seedPin: "PA0",
    buttonPin: "PC13",
  },
  "esp32-free": {
    platform: "esp32",
    profileId: "esp32-free",
    name: "ESP32 DevKit V1",
    fqbn: "esp32:esp32:esp32",
    store: { capacity: MAX_CODE_BYTES[4] + HEADER_SIZE },
    motors: { leftIn1: 25, leftIn2: 26, leftEn: 27, rightIn1: 32, rightIn2: 33, rightEn: 14 },
    sensors: { trig: 23, echo: 22, lineLeft: 19, lineRight: 21, led: 4, buzzer: 16, servo: 17 },
  },
  "ct-expansion-esp32": {
    platform: "esp32",
    profileId: "ct-expansion-esp32",
    name: "CT Expansion Board (ESP32)",
    fqbn: "esp32:esp32:esp32",
    store: { capacity: MAX_CODE_BYTES[5] + HEADER_SIZE },
    motors: { leftIn1: 19, leftIn2: 5, leftEn: 18, rightIn1: 4, rightIn2: 16, rightEn: 17 },
    sensors: { trig: -1, echo: 36, lineLeft: 34, lineRight: 35, led: 2, buzzer: -1, servo: -1 },
  },
  "arduino-nano-free": {
    platform: "avr",
    profileId: "arduino-nano-free",
    name: "Arduino Nano Classic",
    fqbn: "arduino:avr:nano:cpu=atmega328",
    store: { capacity: MAX_CODE_BYTES[6] + HEADER_SIZE },
    motors: { leftIn1: 7, leftIn2: 8, leftEn: 5, rightIn1: 9, rightIn2: 10, rightEn: 6 },
    sensors: { trig: 2, echo: 4, lineLeft: 11, lineRight: 12, led: 13, buzzer: 3, servo: "A0" },
  },
  "arduino-uno-free": {
    platform: "avr",
    profileId: "arduino-uno-free",
    name: "Arduino UNO R3 (tự chọn GPIO)",
    fqbn: "arduino:avr:uno",
    store: { capacity: MAX_CODE_BYTES[7] + HEADER_SIZE },
    motors: { leftIn1: 7, leftIn2: 8, leftEn: 5, rightIn1: 9, rightIn2: 10, rightEn: 6 },
    sensors: { trig: 2, echo: 4, lineLeft: 11, lineRight: 12, led: 13, buzzer: 3, servo: "A0" },
  },
  "ct-robot-edu-board": {
    platform: "esp32",
    profileId: "ct-robot-edu-board",
    name: "CT Robot EDU Board (ESP32)",
    fqbn: "esp32:esp32:esp32",
    store: { capacity: MAX_CODE_BYTES[8] + HEADER_SIZE },
    motors: { leftIn1: 25, leftIn2: 26, leftEn: 27, rightIn1: 32, rightIn2: 33, rightEn: 14 },
    sensors: { trig: 5, echo: 18, lineLeft: 19, lineRight: 21, led: 2, buzzer: 4, servo: 13 },
  },
  "esp32-devkit": {
    platform: "esp32",
    profileId: "esp32-devkit",
    name: "ESP32 DevKit V1",
    fqbn: "esp32:esp32:esp32",
    store: { capacity: MAX_CODE_BYTES[9] + HEADER_SIZE },
    motors: { leftIn1: 25, leftIn2: 26, leftEn: 27, rightIn1: 32, rightIn2: 33, rightEn: 14 },
    sensors: { trig: 23, echo: 22, lineLeft: 19, lineRight: 21, led: 4, buzzer: 16, servo: 17 },
  },
  "esp32-s3-devkit": {
    platform: "esp32",
    profileId: "esp32-s3-devkit",
    name: "ESP32-S3 Dev Module",
    fqbn: "esp32:esp32:esp32s3",
    store: { capacity: MAX_CODE_BYTES[10] + HEADER_SIZE },
    motors: { leftIn1: 4, leftIn2: 5, leftEn: 6, rightIn1: 7, rightIn2: 8, rightEn: 9 },
    sensors: { trig: 10, echo: 11, lineLeft: 12, lineRight: 13, led: 15, buzzer: 16, servo: 17 },
  },
  "arduino-uno": {
    platform: "avr",
    profileId: "arduino-uno",
    name: "Arduino UNO R3",
    fqbn: "arduino:avr:uno",
    store: { capacity: MAX_CODE_BYTES[11] + HEADER_SIZE },
    motors: { leftIn1: 7, leftIn2: 8, leftEn: 5, rightIn1: 9, rightIn2: 10, rightEn: 6 },
    sensors: { trig: 2, echo: 4, lineLeft: 11, lineRight: 12, led: 13, buzzer: 3, servo: "A0" },
  },
  "arduino-nano": {
    platform: "avr",
    profileId: "arduino-nano",
    name: "Arduino Nano Classic",
    fqbn: "arduino:avr:nano:cpu=atmega328",
    store: { capacity: MAX_CODE_BYTES[12] + HEADER_SIZE },
    motors: { leftIn1: 7, leftIn2: 8, leftEn: 5, rightIn1: 9, rightIn2: 10, rightEn: 6 },
    sensors: { trig: 2, echo: 4, lineLeft: 11, lineRight: 12, led: 13, buzzer: 3, servo: "A0" },
  },
  "arduino-nano-old-bootloader": {
    platform: "avr",
    profileId: "arduino-nano-old-bootloader",
    name: "Arduino Nano Classic (bootloader cũ)",
    fqbn: "arduino:avr:nano:cpu=atmega328old",
    store: { capacity: MAX_CODE_BYTES[13] + HEADER_SIZE },
    motors: { leftIn1: 7, leftIn2: 8, leftEn: 5, rightIn1: 9, rightIn2: 10, rightEn: 6 },
    sensors: { trig: 2, echo: 4, lineLeft: 11, lineRight: 12, led: 13, buzzer: 3, servo: "A0" },
  },
};

function pinTable(validPins) {
  const valid = new Set(validPins);
  const out = [];
  for (const port of ["A", "B", "C"]) {
    for (let n = 0; n < 16; n++) out.push(valid.has(`P${port}${n}`) ? `P${port}${n}` : "0xffffffffu");
  }
  return out;
}

export function boardConfigHeader(key) {
  const board = BOARDS[key];
  if (board.platform === "esp32" || board.platform === "avr") {
    const id = BOARD_IDS[board.profileId];
    const m = board.motors;
    const s = board.sensors;
    return [
      `// TỰ SINH bởi firmware/stage.mjs từ ${board.profileId}. Đừng sửa tay.`,
      "#pragma once",
      `#define CT_BOARD_ID ${id}`,
      `#define CT_BOARD_NAME "${board.name}"`,
      `#define CT_STORE_CAPACITY ${board.store.capacity}`,
      `#define CT_LEFT_IN1 ${m.leftIn1}`,
      `#define CT_LEFT_IN2 ${m.leftIn2}`,
      `#define CT_LEFT_EN ${m.leftEn}`,
      `#define CT_RIGHT_IN1 ${m.rightIn1}`,
      `#define CT_RIGHT_IN2 ${m.rightIn2}`,
      `#define CT_RIGHT_EN ${m.rightEn}`,
      `#define CT_TRIG_PIN ${s.trig}`,
      `#define CT_ECHO_PIN ${s.echo}`,
      `#define CT_LINE_LEFT_PIN ${s.lineLeft}`,
      `#define CT_LINE_RIGHT_PIN ${s.lineRight}`,
      `#define CT_LED_PIN ${s.led}`,
      `#define CT_BUZZER_PIN ${s.buzzer}`,
      `#define CT_SERVO_PIN ${s.servo}`,
      "",
    ].join("\n");
  }

  const profile = board.ext.profiles[0];
  const s = profile.sensors;
  const id = BOARD_IDS[board.ext.id];
  const bt = profile.bluetoothPins;
  const button = board.ext.blocks.find(b => b.type.endsWith("_button"));
  const lines = [
    `// TỰ SINH bởi firmware/stage.mjs từ ${board.ext.id}. Đừng sửa tay.`,
    "#pragma once",
    `#define CT_BOARD_ID ${id}`,
    `#define CT_BOARD_NAME "${board.name}"`,
    `#define CT_HOST_SERIAL ${board.hostSerial}`,
    `#define CT_TRIG_PIN ${s.trig}`,
    `#define CT_ECHO_PIN ${s.echo}`,
    `#define CT_LINE_LEFT_PIN ${s.lineLeft}`,
    `#define CT_LINE_RIGHT_PIN ${s.lineRight}`,
    `#define CT_BUZZER_PIN ${s.buzzer}`,
    `#define CT_SERVO_PIN ${s.servo}`,
    `#define CT_LED_PIN ${s.led}`,
    `#define CT_LED_ACTIVE_LOW ${profile.ledActiveLow ? 1 : 0}`,
    `#define CT_BT_RX ${bt.rx}`,
    `#define CT_BT_TX ${bt.tx}`,
    `#define CT_BT_SERIAL Serial${board.btSerialNo}`,
    `#define CT_RANDOM_SEED_PIN ${board.seedPin}`,
    `#define CT_STORE_ADDR ${board.store.addr}u`,
    `#define CT_STORE_CAPACITY ${board.store.capacity}u`,
  ];
  if (board.store.sector) lines.push(`#define CT_STORE_SECTOR ${board.store.sector}`);
  if (button) {
    lines.push(`#define CT_BUTTON_PIN ${board.buttonPin}`, `#define CT_BUTTON_ACTIVE_LOW 1`);
  }
  lines.push("", `static const uint32_t CT_PIN_TABLE[48] = {`, ...pinTable(profile.pinRules.validPins).reduce((rows, p, i) => {
    if (i % 8 === 0) rows.push("  ");
    rows[rows.length - 1] += `${p}, `;
    return rows;
  }, []), "};", "");
  return lines.join("\n");
}

export function stage(key, dest) {
  const board = BOARDS[key];
  if (!board) throw new Error(`Mạch không hợp lệ: ${key}. Chọn: ${Object.keys(BOARDS).join(", ")}`);
  const sketchName = path.basename(dest);
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  fs.writeFileSync(path.join(dest, "board_config.h"), boardConfigHeader(key));

  if (board.platform === "stm32") {
    // Core STM32duino chỉ tạo SerialN khi được bật qua build_opt.h (arduino-cli đọc file này cạnh .ino).
    const bt = board.ext.profiles[0].bluetoothPins;
    fs.writeFileSync(path.join(dest, "build_opt.h"),
      `-DENABLE_HWSERIAL${board.btSerialNo}\n-DPIN_SERIAL${board.btSerialNo}_RX=${bt.rx}\n-DPIN_SERIAL${board.btSerialNo}_TX=${bt.tx}\n`);
    for (const file of ["ct_vm.h", "ct_device.h", "ct_stm32_main.h"]) {
      fs.copyFileSync(path.join(here, "common", file), path.join(dest, file));
    }
    fs.writeFileSync(path.join(dest, `${sketchName}.ino`),
      `// CT Robot EDU - firmware thông dịch cho ${board.name} (tự sinh)\n#include "ct_stm32_main.h"\n\nvoid setup() { ctSetup(); }\nvoid loop() { ctLoop(); }\n`);
  } else if (board.platform === "esp32") {
    for (const file of ["ct_vm.h", "ct_device.h", "ct_esp32_main.h"]) {
      fs.copyFileSync(path.join(here, "common", file), path.join(dest, file));
    }
    fs.writeFileSync(path.join(dest, `${sketchName}.ino`),
      `// CT Robot EDU - firmware thông dịch cho ${board.name} (tự sinh)\n#include "ct_esp32_main.h"\n\nvoid setup() { ctSetup(); }\nvoid loop() { ctLoop(); }\n`);
  } else if (board.platform === "avr") {
    for (const file of ["ct_vm.h", "ct_device.h", "ct_avr_main.h"]) {
      fs.copyFileSync(path.join(here, "common", file), path.join(dest, file));
    }
    fs.writeFileSync(path.join(dest, `${sketchName}.ino`),
      `// CT Robot EDU - firmware thông dịch cho ${board.name} (tự sinh)\n#include "ct_avr_main.h"\n\nvoid setup() { ctSetup(); }\nvoid loop() { ctLoop(); }\n`);
  }
  return dest;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const key = process.argv[2];
  const dest = path.resolve(process.argv[3] || path.join(here, "build", `ct_${key.replace(/-/g, "_")}`));
  console.log(stage(key, dest));
}
