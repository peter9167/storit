/*
 * 스토릿(Storit) 아두이노 펌웨어
 * 이 스케치를 아두이노에 업로드하면 웹 브라우저에서 제어할 수 있습니다.
 *
 * 지원 명령어 (시리얼 통신):
 *   PM:핀:모드      - pinMode (INPUT, OUTPUT, INPUT_PULLUP, PWM, SERVO)
 *   DW:핀:값        - digitalWrite (0 또는 1)
 *   AW:핀:값        - analogWrite (0~255)
 *   DR:핀           - digitalRead (응답: READ:핀:값)
 *   AR:핀           - analogRead (응답: READ:핀:값)
 *   SV:핀:각도      - Servo 제어 (0~180)
 *   TN:핀:주파수    - tone
 *   TN:핀:주파수:지속시간 - tone with duration
 *   NT:핀           - noTone
 */

#include <Servo.h>

Servo servos[12];  // 최대 12개 서보
bool servoAttached[12] = {false};

void setup() {
  Serial.begin(9600);
  Serial.println("STORIT:READY");
}

void loop() {
  if (Serial.available()) {
    String cmd = Serial.readStringUntil('\n');
    cmd.trim();
    if (cmd.length() > 0) {
      processCommand(cmd);
    }
  }
}

void processCommand(String cmd) {
  int firstColon = cmd.indexOf(':');
  if (firstColon < 0) return;

  String type = cmd.substring(0, firstColon);
  String rest = cmd.substring(firstColon + 1);

  if (type == "PM") {
    // pinMode - PM:핀:모드
    int colon = rest.indexOf(':');
    int pin = rest.substring(0, colon).toInt();
    String mode = rest.substring(colon + 1);

    if (mode == "INPUT") pinMode(pin, INPUT);
    else if (mode == "OUTPUT") pinMode(pin, OUTPUT);
    else if (mode == "INPUT_PULLUP") pinMode(pin, INPUT_PULLUP);
    // PWM, SERVO는 별도 처리 불필요

    Serial.println("OK:PM:" + String(pin));
  }
  else if (type == "DW") {
    // digitalWrite - DW:핀:값
    int colon = rest.indexOf(':');
    int pin = rest.substring(0, colon).toInt();
    int val = rest.substring(colon + 1).toInt();

    digitalWrite(pin, val ? HIGH : LOW);
    Serial.println("OK:DW:" + String(pin) + ":" + String(val));
  }
  else if (type == "AW") {
    // analogWrite - AW:핀:값
    int colon = rest.indexOf(':');
    int pin = rest.substring(0, colon).toInt();
    int val = rest.substring(colon + 1).toInt();

    analogWrite(pin, constrain(val, 0, 255));
    Serial.println("OK:AW:" + String(pin) + ":" + String(val));
  }
  else if (type == "DR") {
    // digitalRead - DR:핀
    int pin = rest.toInt();
    int val = digitalRead(pin);
    Serial.println("READ:" + String(pin) + ":" + String(val));
  }
  else if (type == "AR") {
    // analogRead - AR:핀
    int pin = rest.toInt();
    int val = analogRead(pin);
    Serial.println("READ:" + String(pin) + ":" + String(val));
  }
  else if (type == "SV") {
    // Servo - SV:핀:각도
    int colon = rest.indexOf(':');
    int pin = rest.substring(0, colon).toInt();
    int angle = rest.substring(colon + 1).toInt();

    int idx = pin % 12;
    if (!servoAttached[idx]) {
      servos[idx].attach(pin);
      servoAttached[idx] = true;
    }
    servos[idx].write(constrain(angle, 0, 180));
    Serial.println("OK:SV:" + String(pin) + ":" + String(angle));
  }
  else if (type == "TN") {
    // Tone - TN:핀:주파수 또는 TN:핀:주파수:지속시간
    int colon1 = rest.indexOf(':');
    int pin = rest.substring(0, colon1).toInt();
    String freqStr = rest.substring(colon1 + 1);

    int colon2 = freqStr.indexOf(':');
    if (colon2 >= 0) {
      int freq = freqStr.substring(0, colon2).toInt();
      int dur = freqStr.substring(colon2 + 1).toInt();
      tone(pin, freq, dur);
    } else {
      int freq = freqStr.toInt();
      tone(pin, freq);
    }
    Serial.println("OK:TN:" + String(pin));
  }
  else if (type == "NT") {
    // noTone - NT:핀
    int pin = rest.toInt();
    noTone(pin);
    Serial.println("OK:NT:" + String(pin));
  }
}
