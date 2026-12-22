/* =====================================================
   CT ROBOT EDU - FIRMWARE THÔNG DỊCH CHO ESP32 / CT EXPANSION
   Lưu bytecode trong NVS (Preferences) để giữ lại sau khi mất điện.
   Hỗ trợ cả Arduino-ESP32 core 2.x (Bluepad32) và 3.x.
===================================================== */
#pragma once
#include <Arduino.h>
#include <Preferences.h>
#include "board_config.h"
#include "ct_device.h"

#if defined(ESP_ARDUINO_VERSION_MAJOR) && ESP_ARDUINO_VERSION_MAJOR >= 3
  #define CT_LEDC_IS_V3 1
#else
  #define CT_LEDC_IS_V3 0
#endif

static uint8_t ctRxBuffer[CT_STORE_CAPACITY];
static uint8_t ctStoredBuf[CT_STORE_CAPACITY];
static uint32_t ctStoredLen = 0;
static Preferences ctPrefs;

static const uint8_t* ctStoreBase() { return ctStoredBuf; }
static uint32_t ctStoreCapacity() { return CT_STORE_CAPACITY; }

static bool ctStoreErase() {
  ctStoredLen = 0;
  memset(ctStoredBuf, 0, sizeof(ctStoredBuf));
  if (!ctPrefs.begin("ctrobot", false)) return false;
  ctPrefs.clear();
  ctPrefs.end();
  return true;
}

static bool ctStoreWrite(const uint8_t* data, uint32_t n) {
  if (n > CT_STORE_CAPACITY) return false;
  if (!ctPrefs.begin("ctrobot", false)) return false;
  const size_t written = ctPrefs.putBytes("pkg", data, n);
  ctPrefs.end();
  if (written != n) return false;
  memcpy(ctStoredBuf, data, n);
  ctStoredLen = n;
  return true;
}

static void ctStoreLoad() {
  if (!ctPrefs.begin("ctrobot", true)) return;
  const size_t n = ctPrefs.getBytesLength("pkg");
  if (n > 0 && n <= CT_STORE_CAPACITY) {
    ctStoredLen = (uint32_t)ctPrefs.getBytes("pkg", ctStoredBuf, n);
  }
  ctPrefs.end();
}

static int8_t ctLedcPinToCh[48];
static uint8_t ctLedcNextCh = 0;
static bool ctLedcInitDone = false;

static void ctLedcEnsureInit() {
  if (ctLedcInitDone) return;
  for (int i = 0; i < 48; i++) ctLedcPinToCh[i] = -1;
  ctLedcInitDone = true;
}

static bool ctVmLedcAttach(int pin, uint32_t freq, uint8_t res) {
  if (pin < 0) return false;
#if CT_LEDC_IS_V3
  return ledcAttach(pin, freq, res);
#else
  ctLedcEnsureInit();
  if (pin >= 48) return false;
  int8_t ch = ctLedcPinToCh[pin];
  if (ch < 0) {
    if (ctLedcNextCh >= 16) return false;
    ch = (int8_t)(ctLedcNextCh++);
    ctLedcPinToCh[pin] = ch;
  }
  if (ledcSetup((uint8_t)ch, freq, res) == 0) return false;
  ledcAttachPin((uint8_t)pin, (uint8_t)ch);
  return true;
#endif
}

static void ctVmLedcWrite(int pin, uint32_t duty) {
  if (pin < 0) return;
#if CT_LEDC_IS_V3
  ledcWrite(pin, duty);
#else
  ctLedcEnsureInit();
  if (pin < 48 && ctLedcPinToCh[pin] >= 0) {
    ledcWrite((uint8_t)ctLedcPinToCh[pin], duty);
  }
#endif
}

static int pL1 = CT_LEFT_IN1, pL2 = CT_LEFT_IN2, pLE = CT_LEFT_EN;
static int pR1 = CT_RIGHT_IN1, pR2 = CT_RIGHT_IN2, pRE = CT_RIGHT_EN;

static void driveOne(int in1, int in2, int en, int speed) {
  speed = constrain(speed, -100, 100);
  if (in1 >= 0 && in2 >= 0) {
    if (speed > 0) { digitalWrite(in1, HIGH); digitalWrite(in2, LOW); }
    else if (speed < 0) { digitalWrite(in1, LOW); digitalWrite(in2, HIGH); }
    else { digitalWrite(in1, LOW); digitalWrite(in2, LOW); }
  }
  if (en >= 0) {
    ctVmLedcWrite(en, (uint32_t)abs(speed) * 255UL / 100UL);
  }
}

static void hwMotor(int leftPct, int rightPct) {
  driveOne(pL1, pL2, pLE, leftPct);
  driveOne(pR1, pR2, pRE, rightPct);
}

static void hwStop() { hwMotor(0, 0); }

static void hwSetMotorPins(int l1, int l2, int le, int r1, int r2, int re) {
  pL1 = l1; pL2 = l2; pLE = le;
  pR1 = r1; pR2 = r2; pRE = re;
  if (pL1 >= 0) pinMode(pL1, OUTPUT);
  if (pL2 >= 0) pinMode(pL2, OUTPUT);
  if (pR1 >= 0) pinMode(pR1, OUTPUT);
  if (pR2 >= 0) pinMode(pR2, OUTPUT);
  if (pLE >= 0) ctVmLedcAttach(pLE, 1000, 8);
  if (pRE >= 0) ctVmLedcAttach(pRE, 1000, 8);
  hwStop();
}

static void hwLed(int on) {
  if (CT_LED_PIN >= 0) digitalWrite(CT_LED_PIN, on ? HIGH : LOW);
}

static void hwBuzzer(int freq) {
  if (CT_BUZZER_PIN < 0) return;
#if CT_LEDC_IS_V3
  ledcWriteTone(CT_BUZZER_PIN, freq > 0 ? (double)freq : 0);
#else
  ctLedcEnsureInit();
  if (CT_BUZZER_PIN < 48 && ctLedcPinToCh[CT_BUZZER_PIN] >= 0) {
    ledcWriteTone((uint8_t)ctLedcPinToCh[CT_BUZZER_PIN], freq > 0 ? (double)freq : 0);
  }
#endif
}

static int hwDistPins(int trig, int echo) {
  if (trig < 0 || echo < 0) return 400;
  pinMode(trig, OUTPUT); pinMode(echo, INPUT);
  digitalWrite(trig, LOW); delayMicroseconds(2);
  digitalWrite(trig, HIGH); delayMicroseconds(10);
  digitalWrite(trig, LOW);
  const unsigned long us = pulseIn(echo, HIGH, 30000UL);
  return us == 0 ? 400 : (int)(us / 58UL);
}

static int hwDistance() { return hwDistPins(CT_TRIG_PIN, CT_ECHO_PIN); }
static int hwLinePin(int pin) { if (pin < 0) return 0; pinMode(pin, INPUT); return digitalRead(pin); }
static int hwLineLeft() { return hwLinePin(CT_LINE_LEFT_PIN); }
static int hwLineRight() { return hwLinePin(CT_LINE_RIGHT_PIN); }
static int hwButton() { return 0; }
static int hwBtHasKey(int) { return 0; }
static int hwBtRead() { return -1; }
static void hwBtSend(const uint8_t*, int) {}
static void hwDWrite(int pin, int level) { if (pin < 0) return; pinMode(pin, OUTPUT); digitalWrite(pin, level ? HIGH : LOW); }
static int hwDRead(int pin) { if (pin < 0) return 0; pinMode(pin, INPUT); return digitalRead(pin); }
static int hwARead(int pin) { return pin < 0 ? 0 : analogRead(pin); }
static void hwPwm(int pin, int percent) {
  if (pin < 0) return;
  ctVmLedcAttach(pin, 1000, 8);
  ctVmLedcWrite(pin, (uint32_t)constrain(percent, 0, 100) * 255UL / 100UL);
}
static uint32_t hwMillis() { return millis(); }
static long hwRandom(long lo, long hi) { return random(lo, hi); }

static const CtHal ctHal = {
  hwLed, hwBuzzer, nullptr, hwDistance, hwLineLeft, hwLineRight, hwButton,
  hwBtHasKey, hwBtRead, hwBtSend, hwDWrite, hwDRead, hwARead, hwPwm, hwMillis, hwRandom,
  hwMotor, hwSetMotorPins, hwDistPins, hwLinePin, hwStop,
};

static int ioRead() { return Serial.available() > 0 ? Serial.read() : -1; }
static void ioWrite(const uint8_t* d, int n) { Serial.write(d, n); }

static CtDevice ctDevice;

void ctSetup() {
  Serial.begin(115200);
  if (CT_LED_PIN >= 0) { pinMode(CT_LED_PIN, OUTPUT); hwLed(0); }
  if (CT_BUZZER_PIN >= 0) ctVmLedcAttach(CT_BUZZER_PIN, 2000, 10);
  hwSetMotorPins(CT_LEFT_IN1, CT_LEFT_IN2, CT_LEFT_EN, CT_RIGHT_IN1, CT_RIGHT_IN2, CT_RIGHT_EN);
  ctStoreLoad();
  randomSeed(micros());
  ctDevice.begin(&ctHal, CtIO{ioRead, ioWrite},
                 CtStorage{ctStoreBase, ctStoreCapacity, ctStoreWrite, ctStoreErase},
                 CT_BOARD_ID, ctRxBuffer);
}

void ctLoop() { ctDevice.poll(); }
