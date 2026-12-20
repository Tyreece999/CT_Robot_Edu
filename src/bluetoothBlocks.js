import * as Blockly from "blockly";
import { javascriptGenerator } from "blockly/javascript";

/* =====================================================
   BLUETOOTH HC-05 (giữ nguyên) + PS4 (Bluepad32, chỉ ESP32)
   Các khối PS4 sinh mã C++ dùng thư viện Bluepad32.h.
===================================================== */

const BT_COLOUR = "#0284c7";
const PS4_COLOUR = "#1d4ed8";

const BT_KEYS = [
  ["TIẾN (F)", "F"],
  ["LÙI (B)", "B"],
  ["TRÁI (L)", "L"],
  ["PHẢI (R)", "R"],
  ["DỪNG (S)", "S"],
];

/* ---------- HC-05 (không đổi) ---------- */
Blockly.Blocks["ct_bt_has_key"] = {
  init() {
    this.appendDummyInput()
      .appendField("BLUETOOTH NHẬN LỆNH")
      .appendField(new Blockly.FieldDropdown(BT_KEYS), "KEY");
    this.setOutput(true, "Boolean");
    this.setColour(BT_COLOUR);
    this.setTooltip("Đúng khi lệnh Bluetooth đang chờ là ký tự đã chọn (không xóa khỏi bộ đệm).");
  },
};

javascriptGenerator.forBlock["ct_bt_has_key"] = block => {
  const key = block.getFieldValue("KEY");
  return [
    `(BT_SERIAL.available() > 0 && BT_SERIAL.peek() == '${key}')`,
    javascriptGenerator.ORDER_LOGICAL_AND,
  ];
};

Blockly.Blocks["ct_bt_read"] = {
  init() {
    this.appendDummyInput().appendField("ĐỌC KÝ TỰ BLUETOOTH");
    this.setOutput(true, "Number");
    this.setColour(BT_COLOUR);
    this.setTooltip("Trả về mã ký tự nhận được, hoặc -1 nếu chưa có dữ liệu.");
  },
};

javascriptGenerator.forBlock["ct_bt_read"] = () => [
  "BT_SERIAL.read()",
  javascriptGenerator.ORDER_FUNCTION_CALL,
];

Blockly.Blocks["ct_bt_available"] = {
  init() {
    this.appendDummyInput().appendField("CÓ DỮ LIỆU BLUETOOTH");
    this.setOutput(true, "Boolean");
    this.setColour(BT_COLOUR);
    this.setTooltip("Đúng khi có ít nhất một byte đang chờ trong bộ đệm.");
  },
};

javascriptGenerator.forBlock["ct_bt_available"] = () => [
  "(BT_SERIAL.available() > 0)",
  javascriptGenerator.ORDER_RELATIONAL,
];

Blockly.Blocks["ct_bt_send"] = {
  init() {
    this.appendDummyInput()
      .appendField("GỬI BLUETOOTH")
      .appendField(new Blockly.FieldTextInput("OK"), "TEXT");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(BT_COLOUR);
    this.setTooltip("Gửi một dòng chữ tới thiết bị Bluetooth đã kết nối.");
  },
};

javascriptGenerator.forBlock["ct_bt_send"] = block => {
  const text = JSON.stringify(block.getFieldValue("TEXT") || "");
  return `BT_SERIAL.println(${text});\n`;
};

/* ---------- PS4 (Bluepad32, chỉ ESP32) ---------- */


const PS4_AXIS = [
  ["CẦN TRÁI X (trái/phải)", "0"],
  ["CẦN TRÁI Y (lên/xuống)", "1"],
  ["CẦN PHẢI X", "2"],
  ["CẦN PHẢI Y", "3"],
];

const PS4_BUTTON = [
  ["X", "0"],
  ["O (tròn)", "1"],
  ["VUÔNG", "2"],
  ["TAM GIÁC", "3"],
  ["L1", "4"],
  ["R1", "5"],
  ["OPTIONS", "6"],
];

Blockly.Blocks["ct_ps4_connected"] = {
  init() {
    this.appendDummyInput().appendField("PS4 ĐÃ KẾT NỐI");
    this.setOutput(true, "Boolean");
    this.setColour(PS4_COLOUR);
    this.setTooltip("Đúng khi tay cầm PS4 đã ghép đôi và đang gửi dữ liệu.");
  },
};

javascriptGenerator.forBlock["ct_ps4_connected"] = () => {
  return ["ps4Connected()", javascriptGenerator.ORDER_FUNCTION_CALL];
};

Blockly.Blocks["ct_ps4_axis"] = {
  init() {
    this.appendDummyInput()
      .appendField("PS4")
      .appendField(new Blockly.FieldDropdown(PS4_AXIS), "AXIS");
    this.setOutput(true, "Number");
    this.setColour(PS4_COLOUR);
    this.setTooltip("Giá trị cần analog, từ -512 đến 511 (0 khi không nghiêng).");
  },
};

javascriptGenerator.forBlock["ct_ps4_axis"] = block => {
  return [`ps4Axis(${block.getFieldValue("AXIS")})`, javascriptGenerator.ORDER_FUNCTION_CALL];
};

Blockly.Blocks["ct_ps4_button"] = {
  init() {
    this.appendDummyInput()
      .appendField("PS4 NÚT")
      .appendField(new Blockly.FieldDropdown(PS4_BUTTON), "BTN");
    this.setOutput(true, "Boolean");
    this.setColour(PS4_COLOUR);
    this.setTooltip("Đúng khi nút đang được nhấn.");
  },
};

javascriptGenerator.forBlock["ct_ps4_button"] = block => {
  return [`ps4Button(${block.getFieldValue("BTN")})`, javascriptGenerator.ORDER_FUNCTION_CALL];
};

/* Lái xe 2 bên bằng cần trái: tiến/lùi theo LY, rẽ theo LX.
   Chân được chọn qua 4 ô số (nhóm trái: tiến/lùi, nhóm phải: tiến/lùi). */
Blockly.Blocks["ct_ps4_drive"] = {
  init() {
    this.appendDummyInput().appendField("PS4 LÁI XE (cần trái)");
    this.appendDummyInput()
      .appendField("trái tiến")
      .appendField(new Blockly.FieldNumber(13, 0, 39, 1), "LF")
      .appendField("trái lùi")
      .appendField(new Blockly.FieldNumber(23, 0, 39, 1), "LB");
    this.appendDummyInput()
      .appendField("phải tiến")
      .appendField(new Blockly.FieldNumber(14, 0, 39, 1), "RF")
      .appendField("phải lùi")
      .appendField(new Blockly.FieldNumber(27, 0, 39, 1), "RB");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(PS4_COLOUR);
    this.setTooltip("Đọc cần trái và điều khiển 2 bên. Đặt trong vòng LẶP MÃI.");
  },
};

javascriptGenerator.forBlock["ct_ps4_drive"] = block => {
  const lf = block.getFieldValue("LF");
  const lb = block.getFieldValue("LB");
  const rf = block.getFieldValue("RF");
  const rb = block.getFieldValue("RB");
  return `{
  int y = ps4Axis(1);
  int x = ps4Axis(0);
  if (abs(y) < 60) y = 0;
  if (abs(x) < 60) x = 0;
  int fwd = -y / 2;   // đẩy lên = tiến
  int turn = x / 2;   // sang phải = rẽ phải
  ps4Drive(${lf}, ${lb}, fwd + turn);
  ps4Drive(${rf}, ${rb}, fwd - turn);
}\n`;
};

Blockly.Blocks["ct_ps4_stop_button"] = {
  init() {
    this.appendDummyInput().appendField("PS4 DỪNG KHẨN CẤP bằng nút O");
    this.setPreviousStatement(true);
    this.setNextStatement(true);
    this.setColour(PS4_COLOUR);
    this.setTooltip("Nếu nhấn O thì dừng hết động cơ.");
  },
};

javascriptGenerator.forBlock["ct_ps4_stop_button"] = () => {
  return `if (ps4Button(1)) { ps4Drive(13, 23, 0); ps4Drive(14, 27, 0); }\n`;
};

/* ---------- Danh mục Blockly ---------- */
export const BLUETOOTH_TOOLBOX_CATEGORY = {
  kind: "category",
  name: "🔵 Bluetooth",
  colour: BT_COLOUR,
  requires: "bluetooth",
  contents: [
    { kind: "block", type: "ct_bt_has_key" },
    { kind: "block", type: "ct_bt_available" },
    { kind: "block", type: "ct_bt_read" },
    { kind: "block", type: "ct_bt_send" },
  ],
};

export const PS4_TOOLBOX_CATEGORY = {
  kind: "category",
  name: "🎮 PS4",
  colour: PS4_COLOUR,
  requires: "ps4",
  contents: [
    { kind: "block", type: "ct_ps4_connected" },
    { kind: "block", type: "ct_ps4_axis" },
    { kind: "block", type: "ct_ps4_button" },
    { kind: "block", type: "ct_ps4_drive" },
    { kind: "block", type: "ct_ps4_stop_button" },
  ],
};
