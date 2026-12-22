/* =====================================================
   CT ROBOT EDU - FIRMWARE THÔNG DỊCH CHO ARDUINO UNO / NANO (ATmega328P)
   Tối ưu gọn cho 2 KB RAM / 1 KB EEPROM:
     - CT_VM_STACK = 16, CT_VM_VARS = 16
     - CT_STORE_CAPACITY = 512 byte (lưu bền trong EEPROM)
===================================================== */
#pragma once
#define CT_VM_STACK 16
#define CT_VM_VARS 16
#include <Arduino.h>
#include <EEPROM.h>
#include "board_config.h"
#include "ct_device.h"

#ifndef CT_STORE_CAPACITY
#define CT_STORE_CAPACITY 512
#endif

static uint8_t ctRxBuffer[CT_STORE_CAPACITY];

static const uint8_t* ctStoreBase() {
  for (uint16_t i = 0; i < CT_STORE_CAPACITY; i++) ctRxBuffer[i] = EEPROM.read(i);
  return ctRxBuffer;
}
static uint32_t ctStoreCapacity() { return CT_STORE_CAPACITY; }

static bool ctStoreErase() {
  for (uint16_t i = 0; i < CT_STORE_CAPACITY; i++) EEPROM.update(i, 0xFF);
  return true;
}

static bool ctStoreWrite(const uint8_t* data, uint32_t n) {
  if (n > CT_STORE_CAPACITY) return false;
  for (uint32_t i = 0; i < n; i++) EEPROM.update((int)i, data[i]);
  for (uint32_t i = 0; i < n; i++) {
    if (EEPROM.read((int)i) != data[i]) return false;
  }
  return true;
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
  if (en >= 0) analogWrite(en, map(abs(speed), 0, 100, 0, 255));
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
  if (pLE >= 0) pinMode(pLE, OUTPUT);
  if (pRE >= 0) pinMode(pRE, OUTPUT);
  hwStop();
}

static void hwLed(int on) {
  if (CT_LED_PIN >= 0) digitalWrite(CT_LED_PIN, on ? HIGH : LOW);
}
static void hwBuzzer(int freq) {
  if (CT_BUZZER_PIN < 0) return;
  if (freq > 0) tone(CT_BUZZER_PIN, freq, 200);
  else noTone(CT_BUZZER_PIN);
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
static void hwDWrite(int pin, int level) { if (pin < 0) return; pinMode(pin, OUTPUT); digitalWrite(pin, level ? HIGH : LOW); }
static int hwDRead(int pin) { if (pin < 0) return 0; pinMode(pin, INPUT); return digitalRead(pin); }
static int hwARead(int pin) { return pin < 0 ? 0 : analogRead(pin); }
static void hwPwm(int pin, int percent) { if (pin < 0) return; pinMode(pin, OUTPUT); analogWrite(pin, map(constrain(percent, 0, 100), 0, 100, 0, 255)); }
static uint32_t hwMillis() { return millis(); }
static long hwRandom(long lo, long hi) { return random(lo, hi); }

static const CtHal ctHal = {
  hwLed, hwBuzzer, nullptr, hwDistance, hwLineLeft, hwLineRight, nullptr,
  nullptr, nullptr, nullptr, hwDWrite, hwDRead, hwARead, hwPwm, hwMillis, hwRandom,
  hwMotor, hwSetMotorPins, hwDistPins, hwLinePin, hwStop,
};

static int ioRead() { return Serial.available() > 0 ? Serial.read() : -1; }
static void ioWrite(const uint8_t* d, int n) { Serial.write(d, n); }

static CtDevice ctDevice;

void ctSetup() {
  Serial.begin(115200);
  if (CT_LED_PIN >= 0) { pinMode(CT_LED_PIN, OUTPUT); hwLed(0); }
  if (CT_BUZZER_PIN >= 0) pinMode(CT_BUZZER_PIN, OUTPUT);
  hwSetMotorPins(CT_LEFT_IN1, CT_LEFT_IN2, CT_LEFT_EN, CT_RIGHT_IN1, CT_RIGHT_IN2, CT_RIGHT_EN);
  randomSeed(micros());
  ctDevice.begin(&ctHal, CtIO{ioRead, ioWrite},
                 CtStorage{ctStoreBase, ctStoreCapacity, ctStoreWrite, ctStoreErase},
                 CT_BOARD_ID, ctRxBuffer);
}

void ctLoop() { ctDevice.poll(); }
