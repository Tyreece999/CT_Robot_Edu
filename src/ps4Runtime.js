/* Hỗ trợ tay cầm PS4 (Bluepad32) cho ESP32.
   Các hàm này được đưa vào cấp toàn cục của chương trình C++,
   chỉ khi chương trình Blockly có dùng khối PS4. */

export const PS4_USED_RE = /\bps4[A-Z]\w*\s*\(/;

export const PS4_INCLUDE = "#include <Bluepad32.h>";

export const PS4_SETUP_CALL =
  "  BP32.setup(&ps4OnConnected, &ps4OnDisconnected);\n";

export const PS4_CPP_HELPERS = `
// ===== PS4 (Bluepad32) =====
ControllerPtr ps4Controllers[BP32_MAX_GAMEPADS];

void ps4OnConnected(ControllerPtr ctl) {
  for (int i = 0; i < BP32_MAX_GAMEPADS; i++) {
    if (ps4Controllers[i] == nullptr) { ps4Controllers[i] = ctl; break; }
  }
}

void ps4OnDisconnected(ControllerPtr ctl) {
  for (int i = 0; i < BP32_MAX_GAMEPADS; i++) {
    if (ps4Controllers[i] == ctl) { ps4Controllers[i] = nullptr; break; }
  }
}

ControllerPtr ps4Get() {
  BP32.update();
  for (int i = 0; i < BP32_MAX_GAMEPADS; i++) {
    if (ps4Controllers[i] && ps4Controllers[i]->isConnected() && ps4Controllers[i]->hasData())
      return ps4Controllers[i];
  }
  return nullptr;
}

bool ps4Connected() { return ps4Get() != nullptr; }

int ps4Axis(int which) {
  ControllerPtr c = ps4Get();
  if (!c) return 0;
  switch (which) {
    case 0: return c->axisX();
    case 1: return c->axisY();
    case 2: return c->axisRX();
    case 3: return c->axisRY();
  }
  return 0;
}

bool ps4Button(int which) {
  ControllerPtr c = ps4Get();
  if (!c) return false;
  switch (which) {
    case 0: return c->a();
    case 1: return c->b();
    case 2: return c->x();
    case 3: return c->y();
    case 4: return c->l1();
    case 5: return c->r1();
    case 6: return c->miscStart();
  }
  return false;
}

void ps4Drive(int fwdPin, int backPin, int speed) {
  speed = constrain(speed, -255, 255);
  if (speed > 0)      { analogWrite(fwdPin, speed); analogWrite(backPin, 0); }
  else if (speed < 0) { analogWrite(fwdPin, 0);     analogWrite(backPin, -speed); }
  else                { analogWrite(fwdPin, 0);     analogWrite(backPin, 0); }
}
// ===== hết PS4 =====
`;
