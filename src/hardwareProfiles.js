import { PROGRAM_HELPER_USED, PROGRAM_CPP_HELPERS } from "./programRuntime.js";
import { PS4_USED_RE, PS4_INCLUDE, PS4_SETUP_CALL, PS4_CPP_HELPERS } from "./ps4Runtime.js";
// Chân UART cho module Bluetooth HC-05/HC-06 trên ESP32 (Serial2).
// HC-05 TX -> BT_RX_PIN, HC-05 RX -> BT_TX_PIN (qua mạch chia áp 5V->3.3V).
// Cặp chân dự phòng khi profile không khai báo riêng; profile ESP32 chính thức có cặp UART2 riêng.
export const BT_RX_PIN = 16;
export const BT_TX_PIN = 17;

export const ROBOT_TYPES = {
  TWO_WHEEL: "2WD",
  FOUR_WHEEL: "4WD",
};

const AVR_NANO_PINS = {
  leftIn1: 7,
  leftIn2: 8,
  leftEn: 5,
  rightIn1: 9,
  rightIn2: 10,
  rightEn: 6,
};

const AVR_SENSORS = {
  trig: 2,
  echo: 4,
  lineLeft: 11,
  lineRight: 12,
  led: 13,
  buzzer: 3,
  servo: "A0",
};

// Chỉ các chân có vai trò đặc biệt theo MCU/bo mạch được cảnh báo bởi AI.
// Đây KHÔNG phải danh sách chân được profile mẫu sử dụng cho motor/cảm biến.
const AVR_PIN_RULES = {
  gpioMin: 0,
  gpioMax: 19, // D0..D13 và A0..A5 theo ánh xạ số 14..19
  blockedPins: [],
  inputOnlyPins: [],
  invalidRanges: [],
  specialWarnings: [
    { gpio: 0, role: "UART RX / cổng nạp USB" },
    { gpio: 1, role: "UART TX / cổng nạp USB" },
    { gpio: 10, role: "SPI SS" },
    { gpio: 11, role: "SPI MOSI" },
    { gpio: 12, role: "SPI MISO" },
    { gpio: 13, role: "LED tích hợp / SPI SCK" },
    { gpio: 18, role: "A4 / I2C SDA" },
    { gpio: 19, role: "A5 / I2C SCL" },
  ],
};

const ESP32_CLASSIC_PIN_RULES = {
  gpioMin: 0,
  gpioMax: 39,
  blockedPins: Array.from({ length: 6 }, (_, i) => ({ gpio: i + 6, role: "SPI Flash nội bộ ESP32" })),
  inputOnlyPins: [34, 35, 36, 37, 38, 39],
  invalidRanges: [],
  specialWarnings: [
    { gpio: 0, role: "chân boot-strapping (BOOT)" },
    { gpio: 2, role: "chân boot-strapping" },
    { gpio: 5, role: "chân boot-strapping / VSPI" },
    { gpio: 12, role: "chân boot-strapping (MTDI)" },
    { gpio: 15, role: "chân boot-strapping (MTDO)" },
    { gpio: 1, role: "UART0 TX / cổng nạp và Serial Monitor" },
    { gpio: 3, role: "UART0 RX / cổng nạp và Serial Monitor" },
  ],
};

const ESP32_S3_PIN_RULES = {
  gpioMin: 0,
  gpioMax: 48,
  blockedPins: Array.from({ length: 7 }, (_, i) => ({ gpio: i + 26, role: "Flash/PSRAM trên module ESP32-S3 phổ biến" })),
  inputOnlyPins: [46],
  invalidRanges: [[22, 25]],
  specialWarnings: [
    { gpio: 0, role: "chân boot-strapping" },
    { gpio: 3, role: "chân boot-strapping" },
    { gpio: 45, role: "chân boot-strapping" },
    { gpio: 46, role: "chân boot-strapping / input-only" },
    { gpio: 19, role: "USB D- trên ESP32-S3 native USB" },
    { gpio: 20, role: "USB D+ trên ESP32-S3 native USB" },
    { gpio: 43, role: "UART0 TX / Serial Monitor trên nhiều board S3" },
    { gpio: 44, role: "UART0 RX / Serial Monitor trên nhiều board S3" },
  ],
};

// Hardware registry. Pin numbers are defaults for the named board; users can still customize the GPIOs in the hardware panel.
export const HARDWARE_PROFILES = {
  CT_BOARD: {
    id: "ct-robot-edu-board",
    name: "ESP32",
    description: "Bo mạch CT ROBOT EDU, giữ nguyên sơ đồ chân mặc định của dự án.",
    board: "CT ROBOT EDU (ESP32)",
    mcu: "ESP32",
    platform: "esp32",
    fqbn: "esp32:esp32:esp32",
    bootloader: { protocol: "esp32-rom-uart", autoBoot: true, manualFallback: "Giữ BOOT, nhấn nhả EN/RESET rồi nhả BOOT nếu board không tự vào download mode." },
    core: "esp32:esp32 (Arduino-ESP32 3.x)",
    pwmMode: "ledc",
    pins: { leftIn1: 25, leftIn2: 26, leftEn: 27, rightIn1: 32, rightIn2: 33, rightEn: 14 },
    sensors: { trig: 5, echo: 18, lineLeft: 19, lineRight: 21, led: 2, buzzer: 4, servo: 13 },
    pinRules: ESP32_CLASSIC_PIN_RULES,
    bluetoothPins: { rx: 16, tx: 17 },
  },
  ESP32_L298N: {
    id: "esp32-devkit",
    name: "ESP32 DevKit V1",
    description: "Cấu hình mẫu cho ESP32 DevKit V1 / ESP32 Dev Module.",
    board: "ESP32 DevKit V1",
    mcu: "ESP32",
    platform: "esp32",
    fqbn: "esp32:esp32:esp32",
    bootloader: { protocol: "esp32-rom-uart", autoBoot: true, manualFallback: "Giữ BOOT, nhấn nhả EN/RESET rồi nhả BOOT nếu board không tự vào download mode." },
    core: "esp32:esp32 (Arduino-ESP32 3.x)",
    pwmMode: "ledc",
    pins: { leftIn1: 25, leftIn2: 26, leftEn: 27, rightIn1: 32, rightIn2: 33, rightEn: 14 },
    sensors: { trig: 23, echo: 22, lineLeft: 19, lineRight: 21, led: 4, buzzer: 16, servo: 17 },
    pinRules: ESP32_CLASSIC_PIN_RULES,
    bluetoothPins: { rx: 18, tx: 13 },
  },
  ESP32_FREE: {
    id: "esp32-free",
    name: "ESP32 DevKit V1 (tự chọn GPIO)",
    description: "ESP32 DevKit V1 với GPIO do người dùng tự cấu hình.",
    board: "ESP32 DevKit V1",
    mcu: "ESP32",
    platform: "esp32",
    fqbn: "esp32:esp32:esp32",
    bootloader: { protocol: "esp32-rom-uart", autoBoot: true, manualFallback: "Giữ BOOT, nhấn nhả EN/RESET rồi nhả BOOT nếu board không tự vào download mode." },
    core: "esp32:esp32 (Arduino-ESP32 3.x)",
    pwmMode: "ledc",
    pins: { leftIn1: 25, leftIn2: 26, leftEn: 27, rightIn1: 32, rightIn2: 33, rightEn: 14 },
    sensors: { trig: 23, echo: 22, lineLeft: 19, lineRight: 21, led: 4, buzzer: 16, servo: 17 },
    pinRules: ESP32_CLASSIC_PIN_RULES,
    bluetoothPins: { rx: 18, tx: 13 },
  },
  ESP32_S3_L298N: {
    id: "esp32-s3-devkit",
    name: "ESP32-S3 Dev Module",
    description: "Cấu hình tham khảo cho ESP32-S3 Dev Module; kiểm tra sơ đồ chân đúng với phiên bản board đang dùng.",
    board: "ESP32-S3 Dev Module",
    mcu: "ESP32-S3",
    platform: "esp32",
    fqbn: "esp32:esp32:esp32s3",
    bootloader: { protocol: "esp32-rom-uart", autoBoot: true, manualFallback: "Nếu không tự vào download mode, giữ BOOT, nhấn RESET rồi nhả BOOT." },
    core: "esp32:esp32 (Arduino-ESP32 3.x)",
    pwmMode: "ledc",
    // Dùng GPIO ngoại vi thông dụng; tránh các chân USB 19/20, strap 0/3/45/46
    // và nhóm flash/PSRAM 26-32 trên cấu hình S3 phổ biến.
    pins: { leftIn1: 4, leftIn2: 5, leftEn: 6, rightIn1: 7, rightIn2: 8, rightEn: 9 },
    sensors: { trig: 10, echo: 11, lineLeft: 12, lineRight: 13, led: 15, buzzer: 16, servo: 17 },
    pinRules: ESP32_S3_PIN_RULES,
    bluetoothPins: { rx: 18, tx: 21 },
    capabilities: { remove: ["ps4"] },
  },
  ARDUINO_UNO_L298N: {
    id: "arduino-uno",
    name: "Arduino UNO R3",
    description: "Arduino UNO R3 (ATmega328P), chân ENA/ENB mặc định nằm trên chân PWM 5 và 6.",
    board: "Arduino UNO R3",
    mcu: "ATmega328P",
    platform: "avr",
    fqbn: "arduino:avr:uno",
    bootloader: { protocol: "stk500v1", autoBoot: true },
    core: "arduino:avr",
    pwmMode: "analogWrite",
    pins: { ...AVR_NANO_PINS },
    sensors: { ...AVR_SENSORS },
    pinRules: AVR_PIN_RULES,
    capabilities: { remove: ["ps4"] },
  },
  ARDUINO_NANO_L298N: {
    id: "arduino-nano",
    name: "Arduino Nano Classic (ATmega328P)",
    description: "Arduino Nano Classic ATmega328P; tương thích sơ đồ chân UNO, ENA/ENB dùng PWM 5 và 6.",
    board: "Arduino Nano Classic",
    mcu: "ATmega328P",
    platform: "avr",
    fqbn: "arduino:avr:nano:cpu=atmega328",
    bootloader: { protocol: "stk500v1", autoBoot: true },
    core: "arduino:avr",
    pwmMode: "analogWrite",
    pins: { ...AVR_NANO_PINS },
    sensors: { ...AVR_SENSORS },
    pinRules: AVR_PIN_RULES,
    capabilities: { remove: ["ps4"] },
  },
  ARDUINO_NANO_OLD_BOOTLOADER: {
    id: "arduino-nano-old-bootloader",
    name: "Arduino Nano Classic (bootloader cũ)",
    description: "Dành cho Nano clone dùng bootloader cũ; cùng sơ đồ GPIO với Nano ATmega328P.",
    board: "Arduino Nano Classic (old bootloader)",
    mcu: "ATmega328P",
    platform: "avr",
    fqbn: "arduino:avr:nano:cpu=atmega328old",
    bootloader: { protocol: "stk500v1", autoBoot: true, baudRate: 57600 },
    core: "arduino:avr",
    pwmMode: "analogWrite",
    pins: { ...AVR_NANO_PINS },
    sensors: { ...AVR_SENSORS },
    pinRules: AVR_PIN_RULES,
    capabilities: { remove: ["ps4"] },
  },
  ARDUINO_UNO_FREE: {
    id: "arduino-uno-free",
    name: "Arduino UNO R3 (tự chọn GPIO)",
    description: "Arduino UNO R3 với GPIO do người dùng tự cấu hình.",
    board: "Arduino UNO R3",
    mcu: "ATmega328P",
    platform: "avr",
    fqbn: "arduino:avr:uno",
    bootloader: { protocol: "stk500v1", autoBoot: true },
    core: "arduino:avr",
    pwmMode: "analogWrite",
    pins: { ...AVR_NANO_PINS },
    sensors: { ...AVR_SENSORS },
    pinRules: AVR_PIN_RULES,
    capabilities: { remove: ["ps4"] },
  },
  ARDUINO_NANO_FREE: {
    id: "arduino-nano-free",
    name: "Arduino Nano Classic (tự chọn GPIO)",
    description: "Arduino Nano Classic ATmega328P với GPIO do người dùng tự cấu hình.",
    board: "Arduino Nano Classic",
    mcu: "ATmega328P",
    platform: "avr",
    fqbn: "arduino:avr:nano:cpu=atmega328",
    bootloader: { protocol: "stk500v1", autoBoot: true },
    core: "arduino:avr",
    pwmMode: "analogWrite",
    pins: { ...AVR_NANO_PINS },
    sensors: { ...AVR_SENSORS },
    pinRules: AVR_PIN_RULES,
    capabilities: { remove: ["ps4"] },
  },
};

export const BOARD_GROUPS = [
  { label: "Arduino Nano Classic", ids: ["arduino-nano-free"] },
  { label: "Arduino UNO R3", ids: ["arduino-uno-free"] },
  { label: "ESP32", ids: ["esp32-free"] },
  { label: "ESP32-S3", ids: ["esp32-s3-devkit"] },
];

/* =====================================================
   EXTENSION HOOKS
   Registry (src/extensions) đăng ký profile và đóng góp
   vào sketch qua các hàm bên dưới; core không import
   registry để tránh vòng phụ thuộc.
===================================================== */

let extensionProvider = null;

export function setExtensionProvider(provider) {
  extensionProvider = provider;
}

const extensionProfileKey = id => `EXT_${String(id).toUpperCase().replace(/[^A-Z0-9]/g, "_")}`;

export function registerHardwareProfile(profile, groupLabel = "Mạch mở rộng") {
  const key = extensionProfileKey(profile.id);
  const clash = Object.entries(HARDWARE_PROFILES).find(([k, p]) => p.id === profile.id && k !== key);
  if (clash) throw new Error(`Profile id "${profile.id}" đã tồn tại (${clash[0]})`);

  HARDWARE_PROFILES[key] = profile;
  let group = BOARD_GROUPS.find(item => item.label === groupLabel);
  if (!group) {
    group = { label: groupLabel, ids: [] };
    BOARD_GROUPS.push(group);
  }
  if (!group.ids.includes(profile.id)) group.ids.push(profile.id);
}

export function unregisterHardwareProfile(id) {
  delete HARDWARE_PROFILES[extensionProfileKey(id)];
  BOARD_GROUPS.forEach(group => {
    group.ids = group.ids.filter(item => item !== id);
  });
}

export const DEFAULT_HARDWARE_CONFIG = {
  robotType: ROBOT_TYPES.TWO_WHEEL,
  profileId: HARDWARE_PROFILES.ARDUINO_NANO_FREE.id,
  pins: { ...HARDWARE_PROFILES.ARDUINO_NANO_FREE.pins },
  sensors: { ...HARDWARE_PROFILES.ARDUINO_NANO_FREE.sensors },
  motor: {
    pwmFrequency: 1000,
    pwmResolution: 8,
    invertLeft: false,
    invertRight: false,
    turnMsPerDegree: 6,
    leftScale: 100,
    rightScale: 100,
  },
};

/** Mã định danh cũ (có chữ L298N) -> mã mới, để file/cấu hình cũ vẫn nhận ra đúng mạch. */
export const LEGACY_PROFILE_IDS = {
  "arduino-nano-l298n": "arduino-nano",
  "arduino-uno-l298n": "arduino-uno",
  "esp32-l298n": "esp32-devkit",
  "esp32-s3-l298n": "esp32-s3-devkit",
};

export function getHardwareProfile(profileId) {
  const resolvedId = LEGACY_PROFILE_IDS[profileId] || profileId;
  return Object.values(HARDWARE_PROFILES).find(profile => profile.id === resolvedId)
    || HARDWARE_PROFILES.ARDUINO_NANO_L298N;
}

export function profileToConfig(profileId, robotType = ROBOT_TYPES.TWO_WHEEL) {
  const profile = getHardwareProfile(profileId);
  return {
    robotType,
    profileId: profile.id,
    pins: { ...profile.pins },
    sensors: { ...profile.sensors },
    motor: { ...DEFAULT_HARDWARE_CONFIG.motor },
  };
}


/** Trả về cấu hình GPIO mặc định của profile, không giữ các chỉnh sửa trước đó. */
export function resetHardwareConfig(profileId, robotType = ROBOT_TYPES.TWO_WHEEL) {
  return profileToConfig(profileId, robotType);
}

/** Chỉ mạch có khối di chuyển (CT Expansion Board) mới cần chân động cơ; các mạch khác bỏ qua. */
export const profileHasMotors = profile => Boolean(profile?.hasMotors);

export function validateHardwareConfig(config) {
  const profile = getHardwareProfile(config.profileId);
  const errors = [];
  const hasMotors = profileHasMotors(profile);

  if (profile.platform === "avr" && hasMotors) {
    const pwmPins = new Set([3, 5, 6, 9, 10, 11]);
    const leftEn = Number(config.pins.leftEn);
    const rightEn = Number(config.pins.rightEn);

    if (!pwmPins.has(leftEn)) {
      errors.push(`Chân ENA/PWM (${config.pins.leftEn}) không phải chân PWM hợp lệ của ${profile.board}. Chọn 3, 5, 6, 9, 10 hoặc 11.`);
    }
    if (!pwmPins.has(rightEn)) {
      errors.push(`Chân ENB/PWM (${config.pins.rightEn}) không phải chân PWM hợp lệ của ${profile.board}. Chọn 3, 5, 6, 9, 10 hoặc 11.`);
    }
  }

  if (profile.platform === "stm32") {
    const rules = profile.pinRules || {};
    const valid = new Set(rules.validPins || []);
    const pwm = new Set(rules.pwmPins || []);
    const label = { leftIn1: "IN1", leftIn2: "IN2", leftEn: "ENA/PWM", rightIn1: "IN3", rightIn2: "IN4", rightEn: "ENB/PWM",
      trig: "TRIG", echo: "ECHO", lineLeft: "LINE trái", lineRight: "LINE phải", led: "LED", buzzer: "Buzzer", servo: "Servo" };
    for (const group of hasMotors ? ["pins", "sensors"] : ["sensors"]) {
      for (const [key, raw] of Object.entries(config[group] || {})) {
        const name = String(raw).trim().toUpperCase();
        if (!/^P[A-H]\d{1,2}$/.test(name)) {
          errors.push(`Chân ${label[key] || key} "${raw}" không đúng dạng tên chân STM32 (ví dụ PA0, PB12).`);
        } else if (valid.size && !valid.has(name)) {
          errors.push(`Chân ${label[key] || key} (${name}) không có trên ${profile.board}.`);
        }
      }
    }
    const timerReservations = rules.timerReservations || {};
    const pwmTimerMap = rules.pwmTimerMap || {};
    for (const key of hasMotors ? ["leftEn", "rightEn"] : []) {
      const name = String(config.pins?.[key]).trim().toUpperCase();
      if (pwm.size && !pwm.has(name)) {
        errors.push(`Chân ${key === "leftEn" ? "ENA" : "ENB"}/PWM (${name}) không có kênh PWM trên ${profile.board}. Chọn: ${[...pwm].join(", ")}.`);
      }
      const timer = pwmTimerMap[name];
      if (timer) {
        for (const [purpose, reservedTimer] of Object.entries(timerReservations)) {
          if (timer === reservedTimer) {
            const purposeLabel = purpose === "tone" ? "còi/tone()" : purpose === "servo" ? "thư viện Servo" : purpose;
            errors.push(`Chân ${key === "leftEn" ? "ENA" : "ENB"}/PWM (${name}) dùng ${timer}, đang được dành cho ${purposeLabel} trên ${profile.board}; PWM có thể xung đột.`);
          }
        }
      }
    }
  }

  if (profile.platform === "esp32" && hasMotors) {
    const resolution = Number(config.motor.pwmResolution);
    if (!Number.isInteger(resolution) || resolution < 1 || resolution > 14) {
      errors.push("Độ phân giải PWM của ESP32 phải nằm trong khoảng 1–14 bit.");
    }
    const frequency = Number(config.motor.pwmFrequency);
    if (!Number.isFinite(frequency) || frequency < 1 || frequency > 40000) {
      errors.push("Tần số PWM của ESP32 phải nằm trong khoảng 1–40000 Hz.");
    }
  }

  const extensionErrors = extensionProvider?.validate?.({ config, profile });
  if (Array.isArray(extensionErrors)) errors.push(...extensionErrors);

  return errors;
}

const NO_BLUETOOTH_STUB = `struct CtNoBluetooth {
  template <typename... Args> void begin(Args...) {}
  int available() { return 0; }
  int peek() { return -1; }
  int read() { return -1; }
  template <typename T> size_t println(T) { return 0; }
} CT_NO_BT;
#define BT_SERIAL CT_NO_BT
`;

function analyzeSketchUsage(profile, generated, functions, parts) {
  const isEsp32 = profile.platform === "esp32";
  const isStm32 = profile.platform === "stm32";
  const provides = parts?.provides || new Set();
  const disables = parts?.disables || new Set();

  const userCode = `${generated || ""}\n${functions || ""}`;
  const preludeCode = parts?.prelude?.length ? parts.prelude.join("\n") : "";
  const setupCode = parts?.setup?.length ? parts.setup.join("\n") : "";
  const combinedCode = `${userCode}\n${preludeCode}\n${setupCode}`;

  const usesCalibrate = /\brobot\.calibrate\s*\(/.test(userCode);
  const usesSetMotorPins = /\brobot\.setMotorPins\s*\(/.test(userCode);
  const usesTurnLeftAngle = /\brobot\.turnLeftAngle\s*\(/.test(userCode);
  const usesTurnRightAngle = /\brobot\.turnRightAngle\s*\(/.test(userCode);
  const usesTurnAngle = usesTurnLeftAngle || usesTurnRightAngle;
  const usesForward = /\brobot\.forward\s*\(/.test(userCode);
  const usesBackward = /\brobot\.backward\s*\(/.test(userCode);
  const usesTurnLeft = /\brobot\.turnLeft\s*\(/.test(userCode);
  const usesTurnRight = /\brobot\.turnRight\s*\(/.test(userCode);
  const usesForwardContinuous = /\brobot\.forwardContinuous\s*\(/.test(userCode) || usesForward;
  const usesBackwardContinuous = /\brobot\.backwardContinuous\s*\(/.test(userCode) || usesBackward;
  const usesTurnLeftContinuous = /\brobot\.turnLeftContinuous\s*\(/.test(userCode) || usesTurnLeft || usesTurnLeftAngle;
  const usesTurnRightContinuous = /\brobot\.turnRightContinuous\s*\(/.test(userCode) || usesTurnRight || usesTurnRightAngle;
  const usesDirectionSpeed = isStm32 && (usesForwardContinuous || usesBackwardContinuous || usesTurnLeftContinuous || usesTurnRightContinuous);
  const usesMotorLeftBase = /\brobot\.motorLeft\s*\(/.test(userCode) || usesForwardContinuous || usesBackwardContinuous || usesTurnLeftContinuous || usesTurnRightContinuous;
  const usesMotorRightBase = /\brobot\.motorRight\s*\(/.test(userCode) || usesForwardContinuous || usesBackwardContinuous || usesTurnLeftContinuous || usesTurnRightContinuous;
  const usesStop = /\brobot\.stop\s*\(/.test(userCode) || usesSetMotorPins || usesForward || usesBackward || usesTurnLeft || usesTurnRight || usesTurnAngle || usesMotorLeftBase || usesMotorRightBase;
  const usesMotorLeft = usesMotorLeftBase || usesStop;
  const usesMotorRight = usesMotorRightBase || usesStop;
  const usesDriveMotor = usesMotorLeft || usesMotorRight;
  const usesMotorRuntimePins = usesDriveMotor || usesSetMotorPins;

  const usesDistance = /\brobot\.distance\s*\(/.test(userCode);
  const usesLineLeft = /\brobot\.lineLeft\s*\(/.test(userCode);
  const usesLineRight = /\brobot\.lineRight\s*\(/.test(userCode);
  const usesLed = /\brobot\.led\s*\(/.test(userCode);
  const usesBuzzer = /\brobot\.buzzer\s*\(/.test(userCode);
  const usesServo = /\brobot\.servo\s*\(/.test(userCode);
  const usesServoLib = !provides.has("servo") && usesServo;

  const usesAnyRobotMethod = usesCalibrate || usesSetMotorPins || usesDriveMotor
    || usesMotorLeft || usesMotorRight || usesStop
    || usesForwardContinuous || usesBackwardContinuous
    || usesTurnLeftContinuous || usesTurnRightContinuous
    || usesForward || usesBackward || usesTurnLeft || usesTurnRight || usesTurnAngle
    || usesDistance || usesLineLeft || usesLineRight
    || usesLed || usesBuzzer || usesServo;

  const usesLeftIn1 = usesMotorRuntimePins || /\bLEFT_IN1\b/.test(combinedCode);
  const usesLeftIn2 = usesMotorRuntimePins || /\bLEFT_IN2\b/.test(combinedCode);
  const usesLeftEn = usesMotorRuntimePins || /\bLEFT_EN\b/.test(combinedCode);
  const usesRightIn1 = usesMotorRuntimePins || /\bRIGHT_IN1\b/.test(combinedCode);
  const usesRightIn2 = usesMotorRuntimePins || /\bRIGHT_IN2\b/.test(combinedCode);
  const usesRightEn = usesMotorRuntimePins || /\bRIGHT_EN\b/.test(combinedCode);

  const usesTrigPin = (usesDistance && !provides.has("distance") && !disables.has("trig")) || /\bTRIG_PIN\b/.test(combinedCode);
  const usesEchoPin = (usesDistance && !provides.has("distance")) || /\bECHO_PIN\b/.test(combinedCode);
  const usesLineLeftPin = usesLineLeft || /\bLINE_LEFT_PIN\b/.test(combinedCode);
  const usesLineRightPin = usesLineRight || /\bLINE_RIGHT_PIN\b/.test(combinedCode);
  const usesLedPin = (usesLed && !disables.has("led")) || /\bLED_PIN\b/.test(combinedCode);
  const usesBuzzerPin = (usesBuzzer && !disables.has("buzzer")) || /\bBUZZER_PIN\b/.test(combinedCode);
  const usesServoPin = usesServoLib || /\bSERVO_PIN\b/.test(combinedCode);

  const usesLedActiveLow = isStm32 && (usesLed || /\bLED_ACTIVE_LOW\b/.test(combinedCode));
  const usesMotorPwmConsts = (isEsp32 && usesMotorRuntimePins) || /\b(MOTOR_PWM_FREQUENCY|MOTOR_PWM_RESOLUTION)\b/.test(combinedCode);
  const usesLedcAttach = isEsp32 && (usesMotorRuntimePins || (usesBuzzer && !disables.has("buzzer")) || /\bctLedcAttach\s*\(/.test(combinedCode));
  const usesLedcWrite = isEsp32 && (usesDriveMotor || /\bctLedcWrite\s*\(/.test(combinedCode));
  const usesLedcChannels = isEsp32 && (usesLedcAttach || usesLedcWrite || (usesBuzzer && !disables.has("buzzer")) || /\bctLedcPinToChannel\b/.test(combinedCode));
  const usesLedcV3 = isEsp32 && (usesMotorPwmConsts || usesLedcAttach || usesLedcWrite || usesLedcChannels || (usesBuzzer && !disables.has("buzzer")) || /\bCT_LEDC_IS_V3\b/.test(combinedCode));

  const usesInvertMotor = usesDriveMotor || /\b(INVERT_LEFT_MOTOR|INVERT_RIGHT_MOTOR)\b/.test(combinedCode);
  const usesTurnMsPerDegree = usesTurnAngle || usesCalibrate || /\bTURN_MS_PER_DEGREE\b/.test(combinedCode);
  const usesMotorScales = usesDriveMotor || usesCalibrate || /\b(LEFT_SCALE|RIGHT_SCALE)\b/.test(combinedCode);

  const usesBluetooth = /\bBT_SERIAL\b/.test(combinedCode);
  const usesGpioWrite = /\bgpioWrite\s*\(/.test(userCode);
  const usesGpioRead = /\bgpioRead\s*\(/.test(userCode);
  const usesGpioPwm = /\bgpioPwm\s*\(/.test(userCode);
  const usesDistancePins = /\bctDistancePins\s*\(/.test(userCode);
  const usesDigitalLineRead = /\bctDigitalLineRead\s*\(/.test(userCode);
  const usesI2cHum = /\bct(Humidity|Temperature)\s*\(/.test(userCode);
  const usesProgramHelpers = PROGRAM_HELPER_USED.test(userCode);
  const usesPs4 = PS4_USED_RE.test(userCode);
  const usesStringHeader = (usesLed && !disables.has("led"))
    || /\b(strcmp|strncmp|strlen|strcpy|strncpy|strcat|memcpy|memset|memcmp|strchr|strstr)\s*\(/.test(combinedCode);

  const usesBegin = usesMotorRuntimePins
    || (usesDistance && !provides.has("distance"))
    || usesLineLeft
    || usesLineRight
    || (usesLed && !disables.has("led"))
    || (usesBuzzer && !disables.has("buzzer"));

  return {
    usesCalibrate, usesSetMotorPins,
    usesTurnLeftAngle, usesTurnRightAngle, usesTurnAngle,
    usesForward, usesBackward, usesTurnLeft, usesTurnRight,
    usesForwardContinuous, usesBackwardContinuous, usesTurnLeftContinuous, usesTurnRightContinuous,
    usesDirectionSpeed, usesStop, usesMotorLeft, usesMotorRight, usesDriveMotor, usesMotorRuntimePins,
    usesDistance, usesLineLeft, usesLineRight, usesLed, usesBuzzer, usesServo, usesServoLib,
    usesAnyRobotMethod, usesBegin,
    usesLeftIn1, usesLeftIn2, usesLeftEn, usesRightIn1, usesRightIn2, usesRightEn,
    usesTrigPin, usesEchoPin, usesLineLeftPin, usesLineRightPin, usesLedPin, usesBuzzerPin, usesServoPin,
    usesLedActiveLow, usesMotorPwmConsts, usesLedcV3, usesLedcChannels, usesLedcAttach, usesLedcWrite,
    usesInvertMotor, usesTurnMsPerDegree, usesMotorScales,
    usesBluetooth, usesGpioWrite, usesGpioRead, usesGpioPwm,
    usesDistancePins, usesDigitalLineRead, usesI2cHum, usesProgramHelpers, usesPs4, usesStringHeader,
  };
}

function createFullUsage(profile) {
  const isEsp32 = profile.platform === "esp32";
  const isStm32 = profile.platform === "stm32";
  return {
    usesCalibrate: true, usesSetMotorPins: true,
    usesTurnLeftAngle: true, usesTurnRightAngle: true, usesTurnAngle: true,
    usesForward: true, usesBackward: true, usesTurnLeft: true, usesTurnRight: true,
    usesForwardContinuous: true, usesBackwardContinuous: true, usesTurnLeftContinuous: true, usesTurnRightContinuous: true,
    usesDirectionSpeed: isStm32, usesStop: true, usesMotorLeft: true, usesMotorRight: true, usesDriveMotor: true, usesMotorRuntimePins: true,
    usesDistance: true, usesLineLeft: true, usesLineRight: true, usesLed: true, usesBuzzer: true, usesServo: true, usesServoLib: true,
    usesAnyRobotMethod: true, usesBegin: true,
    usesLeftIn1: true, usesLeftIn2: true, usesLeftEn: true, usesRightIn1: true, usesRightIn2: true, usesRightEn: true,
    usesTrigPin: true, usesEchoPin: true, usesLineLeftPin: true, usesLineRightPin: true, usesLedPin: true, usesBuzzerPin: true, usesServoPin: true,
    usesLedActiveLow: isStm32, usesMotorPwmConsts: isEsp32, usesLedcV3: isEsp32, usesLedcChannels: isEsp32, usesLedcAttach: isEsp32, usesLedcWrite: isEsp32,
    usesInvertMotor: true, usesTurnMsPerDegree: true, usesMotorScales: true,
    usesBluetooth: true, usesGpioWrite: true, usesGpioRead: true, usesGpioPwm: true,
    usesDistancePins: true, usesDigitalLineRead: true, usesI2cHum: false, usesProgramHelpers: false, usesPs4: false, usesStringHeader: true,
  };
}

export function buildArduinoHardwareHeader(config, parts = null, usage = null) {
  const profile = getHardwareProfile(config.profileId);
  const p = config.pins;
  const s = config.sensors;
  const m = config.motor;
  const isEsp32 = profile.platform === "esp32";
  const isStm32 = profile.platform === "stm32";
  const pin = value => String(value);
  const u = usage || createFullUsage(profile);

  const sections = [];
  sections.push(
    `// CT ROBOT EDU - HARDWARE CONFIGURATION\n`
    + `// Robot: ${config.robotType === ROBOT_TYPES.FOUR_WHEEL ? "4 bánh" : "2 bánh"}\n`
    + `// Board: ${profile.board}\n`
    + `// MCU: ${profile.mcu}\n`
    + `// FQBN: ${profile.fqbn}\n`
    + `// Hardware Profile: ${config.profileId}`
  );

  const btDisabled = Boolean(parts?.disables?.has("bluetooth-uart"));
  if (u.usesBluetooth) {
    const btRxPin = profile.bluetoothPins?.rx ?? BT_RX_PIN;
    const btTxPin = profile.bluetoothPins?.tx ?? BT_TX_PIN;
    const btHeader = btDisabled
      ? `// Bluetooth HC-05 bị tắt bởi mạch mở rộng.\n// Các khối Bluetooth vẫn biên dịch được nhưng không làm gì.\n${NO_BLUETOOTH_STUB}`
      : isStm32
      ? `// Bluetooth (HC-05/HC-06) qua ${profile.bluetoothUart || "UART"}; chân RX/TX theo từng mạch STM32.\n#define BT_RX_PIN ${btRxPin}\n#define BT_TX_PIN ${btTxPin}\nHardwareSerial BTSerial(BT_RX_PIN, BT_TX_PIN);\n#define BT_SERIAL BTSerial`
      : isEsp32
      ? `// Bluetooth (HC-05/HC-06) qua UART2; chân được chọn riêng cho board này.\n#define BT_SERIAL Serial2\n#define BT_RX_PIN ${btRxPin}\n#define BT_TX_PIN ${btTxPin}`
      : `// Bluetooth (HC-05/HC-06) qua cổng Serial (D0/D1)\n#define BT_SERIAL Serial`;
    sections.push(btHeader);
  }

  const motorPinLines = [];
  if (u.usesLeftIn1) motorPinLines.push(`#define LEFT_IN1 ${pin(p.leftIn1)}`);
  if (u.usesLeftIn2) motorPinLines.push(`#define LEFT_IN2 ${pin(p.leftIn2)}`);
  if (u.usesLeftEn) motorPinLines.push(`#define LEFT_EN ${pin(p.leftEn)}`);
  if (u.usesRightIn1) motorPinLines.push(`#define RIGHT_IN1 ${pin(p.rightIn1)}`);
  if (u.usesRightIn2) motorPinLines.push(`#define RIGHT_IN2 ${pin(p.rightIn2)}`);
  if (u.usesRightEn) motorPinLines.push(`#define RIGHT_EN ${pin(p.rightEn)}`);
  if (motorPinLines.length) {
    sections.push(`// Motor GPIO\n${motorPinLines.join("\n")}`);
  }

  const sensorPinLines = [];
  if (u.usesTrigPin) sensorPinLines.push(`#define TRIG_PIN ${pin(s.trig)}`);
  if (u.usesEchoPin) sensorPinLines.push(`#define ECHO_PIN ${pin(s.echo)}`);
  if (u.usesLineLeftPin) sensorPinLines.push(`#define LINE_LEFT_PIN ${pin(s.lineLeft)}`);
  if (u.usesLineRightPin) sensorPinLines.push(`#define LINE_RIGHT_PIN ${pin(s.lineRight)}`);
  if (u.usesLedPin) sensorPinLines.push(`#define LED_PIN ${pin(s.led)}`);
  if (u.usesBuzzerPin) sensorPinLines.push(`#define BUZZER_PIN ${pin(s.buzzer)}`);
  if (u.usesServoPin) sensorPinLines.push(`#define SERVO_PIN ${pin(s.servo)}`);
  if (sensorPinLines.length) {
    sections.push(`// Sensor / accessory GPIO\n${sensorPinLines.join("\n")}`);
  }

  const disableDefines = ["led", "buzzer", "trig"]
    .filter(item => parts?.disables?.has(item))
    .filter(item => (item === "led" && u.usesLed) || (item === "buzzer" && u.usesBuzzer) || (item === "trig" && u.usesDistance))
    .map(item => `#define CT_NO_${item.toUpperCase()}`);
  if (disableDefines.length) {
    sections.push(`// Tính năng không có trên board này\n${disableDefines.join("\n")}`);
  }

  if (u.usesLedActiveLow) {
    sections.push(`// STM32 (STM32duino): analogWrite() 8 bit; ENA/ENB phải ở chân có kênh PWM của timer.\n#define LED_ACTIVE_LOW ${profile.ledActiveLow ? 1 : 0}`);
  }

  if (isEsp32 && (u.usesMotorPwmConsts || u.usesLedcV3 || u.usesLedcChannels || u.usesLedcAttach || u.usesLedcWrite)) {
    const pwmLines = ["// ESP32 / ESP32-S3: tuong thich ca Arduino-ESP32 core 2.x (Bluepad32) va 3.x."];
    if (u.usesMotorPwmConsts) {
      pwmLines.push(`const uint32_t MOTOR_PWM_FREQUENCY = ${m.pwmFrequency};`);
      pwmLines.push(`const uint8_t MOTOR_PWM_RESOLUTION = ${m.pwmResolution};`);
    }
    if (u.usesLedcV3) {
      pwmLines.push(
        `#if defined(ESP_ARDUINO_VERSION_MAJOR) && ESP_ARDUINO_VERSION_MAJOR >= 3\n`
        + `  #define CT_LEDC_IS_V3 1\n`
        + `#else\n`
        + `  #define CT_LEDC_IS_V3 0\n`
        + `#endif`
      );
    }
    if (u.usesLedcChannels) {
      pwmLines.push(
        `static int8_t ctLedcPinToChannel[48] = {\n`
        + `  -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,\n`
        + `  -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,\n`
        + `  -1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1\n`
        + `};\n`
        + `static uint8_t ctLedcNextChannel = 0;`
      );
    }
    if (u.usesLedcAttach) {
      pwmLines.push(
        `static inline bool ctLedcAttach(int pin, uint32_t freq, uint8_t res) {\n`
        + `#if CT_LEDC_IS_V3\n`
        + `  return ledcAttach(pin, freq, res);\n`
        + `#else\n`
        + `  if (pin < 0 || pin >= 48) return false;\n`
        + `  int8_t ch = ctLedcPinToChannel[pin];\n`
        + `  if (ch < 0) {\n`
        + `    if (ctLedcNextChannel >= 16) return false;\n`
        + `    ch = (int8_t)(ctLedcNextChannel++);\n`
        + `    ctLedcPinToChannel[pin] = ch;\n`
        + `  }\n`
        + `  if (ledcSetup((uint8_t)ch, freq, res) == 0) return false;\n`
        + `  ledcAttachPin((uint8_t)pin, (uint8_t)ch);\n`
        + `  return true;\n`
        + `#endif\n`
        + `}`
      );
    }
    if (u.usesLedcWrite) {
      pwmLines.push(
        `static inline void ctLedcWrite(int pin, uint32_t duty) {\n`
        + `#if CT_LEDC_IS_V3\n`
        + `  ledcWrite(pin, duty);\n`
        + `#else\n`
        + `  if (pin >= 0 && pin < 48 && ctLedcPinToChannel[pin] >= 0) {\n`
        + `    ledcWrite((uint8_t)ctLedcPinToChannel[pin], duty);\n`
        + `  }\n`
        + `#endif\n`
        + `}`
      );
    }
    sections.push(pwmLines.join("\n"));
  }

  const calLines = [];
  if (u.usesInvertMotor) {
    calLines.push(`const bool INVERT_LEFT_MOTOR = ${m.invertLeft ? "true" : "false"};`);
    calLines.push(`const bool INVERT_RIGHT_MOTOR = ${m.invertRight ? "true" : "false"};`);
  }
  if (u.usesTurnMsPerDegree) {
    calLines.push(`float TURN_MS_PER_DEGREE = ${m.turnMsPerDegree};`);
  }
  if (u.usesMotorScales) {
    calLines.push(`int LEFT_SCALE = ${m.leftScale};`);
    calLines.push(`int RIGHT_SCALE = ${m.rightScale};`);
  }
  if (calLines.length) {
    sections.push(calLines.join("\n"));
  }

  return `${sections.join("\n\n")}\n\n`;
}

function buildRobotRuntime(profile, usage, parts = null) {
  const isEsp32 = profile.platform === "esp32";
  const isStm32 = profile.platform === "stm32";
  const provides = parts?.provides || new Set();
  const disables = parts?.disables || new Set();
  const u = usage;

  const chunks = [];

  if (u.usesAnyRobotMethod) {
    const label = isEsp32
      ? "// ===== Robot API cho ESP32 / ESP32-S3 =====\n"
      : isStm32
      ? "// ===== Robot API cho STM32 (STM32duino) =====\n"
      : "// ===== Robot API cho Arduino UNO R3 / Nano Classic =====\n";

    const members = [];

    if (u.usesCalibrate) {
      members.push(
`  void calibrate(float turnMsPerDegree, int leftPct, int rightPct) {
    TURN_MS_PER_DEGREE = turnMsPerDegree;
    LEFT_SCALE = constrain(leftPct, 10, 200);
    RIGHT_SCALE = constrain(rightPct, 10, 200);
  }`
      );
    }

    if (u.usesDriveMotor) {
      if (isEsp32) {
        members.push(
`  void driveMotor(int in1, int in2, int en, int speed, bool invert, int scale) {
    speed = constrain(speed, -100, 100);
    speed = constrain(speed * scale / 100, -100, 100);
    if (invert) speed = -speed;
    const uint32_t maxDuty = (1UL << MOTOR_PWM_RESOLUTION) - 1UL;
    const uint32_t duty = (uint32_t)abs(speed) * maxDuty / 100UL;
    if (speed > 0) { digitalWrite(in1, HIGH); digitalWrite(in2, LOW); }
    else if (speed < 0) { digitalWrite(in1, LOW); digitalWrite(in2, HIGH); }
    else { digitalWrite(in1, LOW); digitalWrite(in2, LOW); }
    if (en >= 0) ctLedcWrite(en, duty);
  }`
        );
      } else {
        members.push(
`  void driveMotor(int in1, int in2, int en, int speed, bool invert, int scale) {
    speed = constrain(speed, -100, 100);
    speed = constrain(speed * scale / 100, -100, 100);
    if (invert) speed = -speed;
    const int pwm = map(abs(speed), 0, 100, 0, 255);
    if (speed > 0) { digitalWrite(in1, HIGH); digitalWrite(in2, LOW); }
    else if (speed < 0) { digitalWrite(in1, LOW); digitalWrite(in2, HIGH); }
    else { digitalWrite(in1, LOW); digitalWrite(in2, LOW); }
    if (en >= 0) analogWrite(en, pwm);
  }`
        );
      }
    }

    if (u.usesBegin) {
      const beginLines = [];
      if (u.usesMotorRuntimePins) {
        beginLines.push(`    pinMode(LEFT_IN1, OUTPUT); pinMode(LEFT_IN2, OUTPUT);`);
        beginLines.push(`    pinMode(RIGHT_IN1, OUTPUT); pinMode(RIGHT_IN2, OUTPUT);`);
        if (!isEsp32) {
          beginLines.push(`    if (LEFT_EN >= 0) pinMode(LEFT_EN, OUTPUT); if (RIGHT_EN >= 0) pinMode(RIGHT_EN, OUTPUT);`);
        }
      }
      if (u.usesDistance && !provides.has("distance")) {
        beginLines.push(`    pinMode(ECHO_PIN, INPUT);`);
        if (!disables.has("trig")) {
          beginLines.push(`    pinMode(TRIG_PIN, OUTPUT); digitalWrite(TRIG_PIN, LOW);`);
        }
      }
      if (u.usesLineLeft) beginLines.push(`    pinMode(LINE_LEFT_PIN, INPUT);`);
      if (u.usesLineRight) beginLines.push(`    pinMode(LINE_RIGHT_PIN, INPUT);`);
      if (u.usesLed && !disables.has("led")) {
        beginLines.push(`    pinMode(LED_PIN, OUTPUT);`);
        if (isStm32) beginLines.push(`    led("OFF");`);
      }
      if (u.usesBuzzer && !disables.has("buzzer")) {
        beginLines.push(`    pinMode(BUZZER_PIN, OUTPUT);`);
      }
      if (isEsp32) {
        const pwmChecks = [];
        if (u.usesMotorRuntimePins) {
          beginLines.push(`    const bool leftPwmReady = LEFT_EN < 0 || ctLedcAttach(LEFT_EN, MOTOR_PWM_FREQUENCY, MOTOR_PWM_RESOLUTION);`);
          beginLines.push(`    const bool rightPwmReady = RIGHT_EN < 0 || ctLedcAttach(RIGHT_EN, MOTOR_PWM_FREQUENCY, MOTOR_PWM_RESOLUTION);`);
          pwmChecks.push("!leftPwmReady", "!rightPwmReady");
        }
        if (u.usesBuzzer && !disables.has("buzzer")) {
          beginLines.push(`    const bool buzzerPwmReady = ctLedcAttach(BUZZER_PIN, 2000, 10);`);
          pwmChecks.push("!buzzerPwmReady");
        }
        if (pwmChecks.length) {
          beginLines.push(`    if (${pwmChecks.join(" || ")}) {\n      Serial.println("ERROR: Khong the khoi tao LEDC. Kiem tra GPIO va cau hinh PWM.");\n    }`);
        }
      }
      if (u.usesMotorRuntimePins && u.usesStop) {
        beginLines.push(`    stop();`);
      }
      if (beginLines.length) {
        members.push(`  void begin() {\n${beginLines.join("\n")}\n  }`);
      }
    }

    if (u.usesMotorRuntimePins) {
      members.push(
`  int pLeftIn1 = LEFT_IN1;
  int pLeftIn2 = LEFT_IN2;
  int pLeftEn = LEFT_EN;
  int pRightIn1 = RIGHT_IN1;
  int pRightIn2 = RIGHT_IN2;
  int pRightEn = RIGHT_EN;`
      );
    }

    if (u.usesSetMotorPins) {
      const esp32Attach = isEsp32
        ? `\n    if (pLeftEn >= 0) ctLedcAttach(pLeftEn, MOTOR_PWM_FREQUENCY, MOTOR_PWM_RESOLUTION);\n    if (pRightEn >= 0) ctLedcAttach(pRightEn, MOTOR_PWM_FREQUENCY, MOTOR_PWM_RESOLUTION);`
        : "";
      members.push(
`  void setMotorPins(int l1, int l2, int le, int r1, int r2, int re) {
    pLeftIn1 = l1; pLeftIn2 = l2; pLeftEn = le;
    pRightIn1 = r1; pRightIn2 = r2; pRightEn = re;
    pinMode(pLeftIn1, OUTPUT); pinMode(pLeftIn2, OUTPUT);
    pinMode(pRightIn1, OUTPUT); pinMode(pRightIn2, OUTPUT);
    if (pLeftEn >= 0) pinMode(pLeftEn, OUTPUT);
    if (pRightEn >= 0) pinMode(pRightEn, OUTPUT);${esp32Attach}
    stop();
  }`
      );
    }

    if (u.usesMotorLeft) members.push(`  void motorLeft(int speed) { driveMotor(pLeftIn1, pLeftIn2, pLeftEn, speed, INVERT_LEFT_MOTOR, LEFT_SCALE); }`);
    if (u.usesMotorRight) members.push(`  void motorRight(int speed) { driveMotor(pRightIn1, pRightIn2, pRightEn, speed, INVERT_RIGHT_MOTOR, RIGHT_SCALE); }`);
    if (u.usesStop) members.push(`  void stop() { motorLeft(0); motorRight(0); }`);

    if (u.usesDirectionSpeed) {
      members.push(`  int directionSpeed(int s) { return constrain(s, 0, 100); }`);
    }
    if (u.usesForwardContinuous) {
      members.push(isStm32
        ? `  void forwardContinuous(int s) { s = directionSpeed(s); motorLeft(s); motorRight(s); }`
        : `  void forwardContinuous(int s) { motorLeft(s); motorRight(s); }`);
    }
    if (u.usesBackwardContinuous) {
      members.push(isStm32
        ? `  void backwardContinuous(int s) { s = directionSpeed(s); motorLeft(-s); motorRight(-s); }`
        : `  void backwardContinuous(int s) { motorLeft(-s); motorRight(-s); }`);
    }
    if (u.usesTurnLeftContinuous) {
      members.push(isStm32
        ? `  void turnLeftContinuous(int s) { s = directionSpeed(s); motorLeft(-s); motorRight(s); }`
        : `  void turnLeftContinuous(int s) { motorLeft(-s); motorRight(s); }`);
    }
    if (u.usesTurnRightContinuous) {
      members.push(isStm32
        ? `  void turnRightContinuous(int s) { s = directionSpeed(s); motorLeft(s); motorRight(-s); }`
        : `  void turnRightContinuous(int s) { motorLeft(s); motorRight(-s); }`);
    }

    if (u.usesForward) members.push(`  void forward(int s, float sec) { forwardContinuous(s); delay((unsigned long)(max(0.0f, sec) * 1000)); stop(); }`);
    if (u.usesBackward) members.push(`  void backward(int s, float sec) { backwardContinuous(s); delay((unsigned long)(max(0.0f, sec) * 1000)); stop(); }`);
    if (u.usesTurnLeft) members.push(`  void turnLeft(int s, float sec) { turnLeftContinuous(s); delay((unsigned long)(max(0.0f, sec) * 1000)); stop(); }`);
    if (u.usesTurnRight) members.push(`  void turnRight(int s, float sec) { turnRightContinuous(s); delay((unsigned long)(max(0.0f, sec) * 1000)); stop(); }`);

    if (u.usesTurnLeftAngle) members.push(`  void turnLeftAngle(int s, int deg) { turnLeftContinuous(s); delay((unsigned long)(max(0, deg) * TURN_MS_PER_DEGREE)); stop(); }`);
    if (u.usesTurnRightAngle) members.push(`  void turnRightAngle(int s, int deg) { turnRightContinuous(s); delay((unsigned long)(max(0, deg) * TURN_MS_PER_DEGREE)); stop(); }`);

    if (u.usesDistance) {
      if (isEsp32) {
        members.push(
`  int distance() {
#if defined(CT_OVERRIDE_DISTANCE)
    return CT_OVERRIDE_DISTANCE();
#elif defined(CT_NO_TRIG)
    return 400;
#else
    digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
    digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
    digitalWrite(TRIG_PIN, LOW);
    const unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000UL);
    if (us == 0) return 400;
    return (int)(us / 58UL);
#endif
  }`
        );
      } else {
        members.push(
`  int distance() {
    digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);
    digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);
    digitalWrite(TRIG_PIN, LOW);
    const unsigned long us = pulseIn(ECHO_PIN, HIGH, 30000UL);
    if (us == 0) return 400;
    return (int)(us / 58UL);
  }`
        );
      }
    }

    if (u.usesLineLeft) members.push(`  int lineLeft() { return digitalRead(LINE_LEFT_PIN); }`);
    if (u.usesLineRight) members.push(`  int lineRight() { return digitalRead(LINE_RIGHT_PIN); }`);

    if (u.usesLed) {
      if (disables.has("led")) {
        members.push(`  void led(const char* state) { (void)state; }`);
      } else if (isStm32) {
        members.push(
`  // LED_ACTIVE_LOW = 1: LED sáng khi chân ở mức THẤP (LED PC13 trên Blue Pill / Black Pill).
  void led(const char* state) {
    const bool on = strcmp(state, "ON") == 0;
    digitalWrite(LED_PIN, (on != (LED_ACTIVE_LOW != 0)) ? HIGH : LOW);
  }`
        );
      } else {
        members.push(`  void led(const char* state) { digitalWrite(LED_PIN, strcmp(state, "ON") == 0 ? HIGH : LOW); }`);
      }
    }

    if (u.usesBuzzer) {
      if (disables.has("buzzer")) {
        members.push(`  void buzzer(int freq) { (void)freq; }`);
      } else if (isEsp32) {
        members.push(
`  void buzzer(int freq) {
#if CT_LEDC_IS_V3
    if (freq > 0) {
      ledcWriteTone(BUZZER_PIN, (double)freq);
      delay(200);
      ledcWriteTone(BUZZER_PIN, 0);
    } else {
      ledcWriteTone(BUZZER_PIN, 0);
    }
#else
    if (BUZZER_PIN >= 0 && BUZZER_PIN < 48 && ctLedcPinToChannel[BUZZER_PIN] >= 0) {
      const uint8_t ch = (uint8_t)ctLedcPinToChannel[BUZZER_PIN];
      if (freq > 0) {
        ledcWriteTone(ch, (double)freq);
        delay(200);
        ledcWriteTone(ch, 0);
      } else {
        ledcWriteTone(ch, 0);
      }
    }
#endif
  }`
        );
      } else {
        members.push(`  void buzzer(int freq) { if (freq > 0) tone(BUZZER_PIN, freq, 200); else noTone(BUZZER_PIN); }`);
      }
    }

    if (u.usesServo) {
      members.push(`  void servo(int angle) { SERVO_WRITE(constrain(angle, 0, 180)); }`);
    }

    chunks.push(`${label}struct RobotAPI {\n${members.join("\n\n")}\n} robot;\n`);
  }

  const gpioHelpers = [];
  if (u.usesGpioWrite) gpioHelpers.push(`void gpioWrite(int pin, int state) { pinMode(pin, OUTPUT); digitalWrite(pin, state); }`);
  if (u.usesGpioRead) gpioHelpers.push(`int gpioRead(int pin) { pinMode(pin, INPUT); return digitalRead(pin); }`);
  if (u.usesGpioPwm) gpioHelpers.push(`void gpioPwm(int pin, int percent) { pinMode(pin, OUTPUT); analogWrite(pin, map(constrain(percent, 0, 100), 0, 100, 0, 255)); }`);
  if (gpioHelpers.length) {
    chunks.push(`${gpioHelpers.join("\n")}\n`);
  }

  return chunks.join("\n");
}

export function buildArduinoSketch(config, generated, functions = "") {
  const profile = getHardwareProfile(config.profileId);
  const isEsp32 = profile.platform === "esp32";
  const isStm32 = profile.platform === "stm32";
  const parts = extensionProvider?.sketchParts?.({ config, profile, generated, functions }) || null;
  const provides = parts?.provides || new Set();
  const usage = analyzeSketchUsage(profile, generated, functions, parts);

  const btDisabled = Boolean(parts?.disables?.has("bluetooth-uart"));
  const btBegin = !usage.usesBluetooth || btDisabled ? ""
    : isEsp32 ? "  BT_SERIAL.begin(115200, SERIAL_8N1, BT_RX_PIN, BT_TX_PIN);\n"
    : isStm32 ? "  BT_SERIAL.begin(115200);\n"
    : "";

  const includes = ["#include <Arduino.h>"];
  if (usage.usesStringHeader) includes.push("#include <string.h>");
  for (const inc of parts?.includes || []) {
    if (!includes.includes(inc)) includes.push(inc);
  }
  if (usage.usesServoLib) {
    const servoInc = isEsp32 ? "#include <ESP32Servo.h>" : "#include <Servo.h>";
    if (!includes.includes(servoInc)) includes.push(servoInc);
  }
  if (usage.usesI2cHum && !includes.includes("#include <Wire.h>")) {
    includes.push("#include <Wire.h>");
  }

  const servoSetup = usage.usesServo
    ? provides.has("servo")
      ? `#define SERVO_WRITE(a) CT_OVERRIDE_SERVO(a)\n\n`
      : `Servo robotServo;\n#define SERVO_WRITE(a) robotServo.write(a)\n\n`
    : "";

  const servoAttach = usage.usesServoLib
    ? isEsp32
      ? `  robotServo.attach(SERVO_PIN, 500, 2400);\n`
      : `  robotServo.attach(SERVO_PIN);\n`
    : "";

  const runtime = buildRobotRuntime(profile, usage, parts);
  const robotBegin = usage.usesBegin ? "  robot.begin();\n" : "";

  const functionSection = functions
    ? `\n// ===== Biến, danh sách và hàm tự tạo =====\n${functions}\n`
    : "";
  const body = (generated || "")
    .trimEnd()
    .split("\n")
    .map(line => (line ? `  ${line}` : line))
    .join("\n");

  const humHelpers = usage.usesI2cHum ? `
// ===== Cảm biến độ ẩm / nhiệt độ I2C (AHT10/20/21 hoặc SHT3x) =====
static uint8_t ctHumAddr = 0;
static uint8_t ctHumType = 0;  // 1 = AHT, 2 = SHT3x
static float ctHumValue = 0, ctTempValue = 0;
static unsigned long ctHumLastMs = 0;
static bool ctHumPing(uint8_t addr) {
  Wire.beginTransmission(addr);
  return Wire.endTransmission() == 0;
}
static void ctHumBegin() {
  ${isEsp32 && config.sensors?.sda !== "" && config.sensors?.sda != null && config.sensors?.sda !== -1 && config.sensors?.scl !== "" && config.sensors?.scl != null && config.sensors?.scl !== -1 ? `Wire.begin(${Number(config.sensors.sda)}, ${Number(config.sensors.scl)});` : "Wire.begin();"}
  if (ctHumPing(0x38)) {
    ctHumAddr = 0x38; ctHumType = 1;
    Wire.beginTransmission(0x38); Wire.write((uint8_t)0xBE); Wire.write((uint8_t)0x08); Wire.write((uint8_t)0x00);
    Wire.endTransmission();
    delay(20);
  } else if (ctHumPing(0x44)) { ctHumAddr = 0x44; ctHumType = 2; }
  else if (ctHumPing(0x45)) { ctHumAddr = 0x45; ctHumType = 2; }
  else Serial.println("WARN: Khong thay cam bien do am (AHT 0x38 / SHT3x 0x44-0x45) tren I2C.");
}
static bool ctHumRead() {
  if (!ctHumAddr) return false;
  if (ctHumLastMs != 0 && millis() - ctHumLastMs < 250) return true;
  uint8_t b[6] = {0};
  if (ctHumType == 1) {
    Wire.beginTransmission(ctHumAddr);
    Wire.write((uint8_t)0xAC); Wire.write((uint8_t)0x33); Wire.write((uint8_t)0x00);
    if (Wire.endTransmission() != 0) return false;
    delay(80);
    if (Wire.requestFrom((int)ctHumAddr, 6) != 6) return false;
    for (int i = 0; i < 6; i++) b[i] = (uint8_t)Wire.read();
    if (b[0] & 0x80) return false;
    const uint32_t rh = ((uint32_t)b[1] << 12) | ((uint32_t)b[2] << 4) | (b[3] >> 4);
    const uint32_t rt = (((uint32_t)b[3] & 0x0F) << 16) | ((uint32_t)b[4] << 8) | b[5];
    ctHumValue = rh * 100.0f / 1048576.0f;
    ctTempValue = rt * 200.0f / 1048576.0f - 50.0f;
  } else {
    Wire.beginTransmission(ctHumAddr);
    Wire.write((uint8_t)0x24); Wire.write((uint8_t)0x00);
    if (Wire.endTransmission() != 0) return false;
    delay(20);
    if (Wire.requestFrom((int)ctHumAddr, 6) != 6) return false;
    for (int i = 0; i < 6; i++) b[i] = (uint8_t)Wire.read();
    const uint16_t rt = ((uint16_t)b[0] << 8) | b[1];
    const uint16_t rh = ((uint16_t)b[3] << 8) | b[4];
    ctTempValue = -45.0f + 175.0f * rt / 65535.0f;
    ctHumValue = 100.0f * rh / 65535.0f;
  }
  ctHumLastMs = millis();
  return true;
}
float ctHumidity() { return ctHumRead() ? ctHumValue : -1.0f; }
float ctTemperature() { return ctHumRead() ? ctTempValue : -100.0f; }
` : "";

  const pinSensorLines = [];
  if (usage.usesDistancePins) {
    pinSensorLines.push(
`int ctDistancePins(int trigPin, int echoPin) {
  pinMode(trigPin, OUTPUT);
  pinMode(echoPin, INPUT);
  digitalWrite(trigPin, LOW); delayMicroseconds(2);
  digitalWrite(trigPin, HIGH); delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  const unsigned long us = pulseIn(echoPin, HIGH, 30000UL);
  if (us == 0) return 400;
  return (int)(us / 58UL);
}`
    );
  }
  if (usage.usesDigitalLineRead) {
    pinSensorLines.push(
`int ctDigitalLineRead(int pin) {
  pinMode(pin, INPUT);
  return digitalRead(pin);
}`
    );
  }
  const pinSensorHelpers = pinSensorLines.length
    ? `\n// ===== Cảm biến chọn chân GPIO trực tiếp =====\n${pinSensorLines.join("\n")}\n`
    : "";
  const humSetup = usage.usesI2cHum ? "  ctHumBegin();\n" : "";

  return `${includes.join("\n")}\n${usage.usesPs4 ? PS4_INCLUDE + "\n" : ""}\n${buildArduinoHardwareHeader(config, parts, usage)}${servoSetup}${parts?.prelude?.length ? parts.prelude.join("\n") + "\n\n" : ""}${pinSensorHelpers}${humHelpers}${usage.usesProgramHelpers ? PROGRAM_CPP_HELPERS + "\n" : ""}${usage.usesPs4 ? PS4_CPP_HELPERS + "\n" : ""}${runtime}${functionSection}\nvoid setup() {\n  Serial.begin(115200);\n${btBegin}${robotBegin}${humSetup}${usage.usesPs4 ? PS4_SETUP_CALL : ""}${servoAttach}${parts?.setup?.length ? parts.setup.join("") : ""}\n  // ===== Chương trình từ Blockly =====\n${body}\n}\n\nvoid loop() {\n  // Chương trình Blockly chạy trong setup(). Dùng khối LẶP MÃI để chạy liên tục.\n}\n`;
}