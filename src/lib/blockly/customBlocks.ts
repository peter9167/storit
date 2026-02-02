import * as Blockly from 'blockly';

// 한글 커스텀 블록 정의
export function defineCustomBlocks() {
  // ============ 이벤트 블록 ============
  Blockly.Blocks['event_start'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('시작하면');
      this.setNextStatement(true, null);
      this.setColour('#FFBF00');
      this.setTooltip('프로그램이 시작될 때 실행됩니다');
    }
  };

  Blockly.Blocks['event_clicked'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('클릭하면');
      this.setNextStatement(true, null);
      this.setColour('#FFBF00');
      this.setTooltip('캐릭터를 클릭하면 실행됩니다');
    }
  };

  Blockly.Blocks['event_key_pressed'] = {
    init: function() {
      this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
          ['스페이스', 'space'],
          ['위쪽 화살표', 'up'],
          ['아래쪽 화살표', 'down'],
          ['왼쪽 화살표', 'left'],
          ['오른쪽 화살표', 'right'],
          ['a', 'a'],
          ['b', 'b'],
          ['c', 'c'],
        ]), 'KEY')
        .appendField('키를 누르면');
      this.setNextStatement(true, null);
      this.setColour('#FFBF00');
      this.setTooltip('특정 키를 누르면 실행됩니다');
    }
  };

  // ============ 동작 블록 ============
  Blockly.Blocks['motion_move'] = {
    init: function() {
      this.appendValueInput('STEPS')
        .setCheck('Number');
      this.appendDummyInput()
        .appendField('만큼 이동하기');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4C97FF');
      this.setTooltip('지정한 거리만큼 이동합니다');
    }
  };

  Blockly.Blocks['motion_turn_right'] = {
    init: function() {
      this.appendValueInput('DEGREES')
        .setCheck('Number')
        .appendField('↻ 오른쪽으로');
      this.appendDummyInput()
        .appendField('도 회전하기');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4C97FF');
      this.setTooltip('오른쪽으로 회전합니다');
    }
  };

  Blockly.Blocks['motion_turn_left'] = {
    init: function() {
      this.appendValueInput('DEGREES')
        .setCheck('Number')
        .appendField('↺ 왼쪽으로');
      this.appendDummyInput()
        .appendField('도 회전하기');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4C97FF');
      this.setTooltip('왼쪽으로 회전합니다');
    }
  };

  Blockly.Blocks['motion_goto_xy'] = {
    init: function() {
      this.appendValueInput('X')
        .setCheck('Number')
        .appendField('x:');
      this.appendValueInput('Y')
        .setCheck('Number')
        .appendField('y:');
      this.appendDummyInput()
        .appendField('으로 이동하기');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#4C97FF');
      this.setTooltip('지정한 좌표로 이동합니다');
    }
  };

  // ============ 형태 블록 ============
  Blockly.Blocks['looks_say'] = {
    init: function() {
      this.appendValueInput('MESSAGE')
        .setCheck('String');
      this.appendDummyInput()
        .appendField('라고 말하기');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#9966FF');
      this.setTooltip('말풍선을 표시합니다');
    }
  };

  Blockly.Blocks['looks_say_for_seconds'] = {
    init: function() {
      this.appendValueInput('MESSAGE')
        .setCheck('String');
      this.appendValueInput('SECONDS')
        .setCheck('Number')
        .appendField('을(를)');
      this.appendDummyInput()
        .appendField('초 동안 말하기');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#9966FF');
      this.setTooltip('지정한 시간 동안 말풍선을 표시합니다');
    }
  };

  Blockly.Blocks['looks_show'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('보이기');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#9966FF');
      this.setTooltip('캐릭터를 보이게 합니다');
    }
  };

  Blockly.Blocks['looks_hide'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('숨기기');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#9966FF');
      this.setTooltip('캐릭터를 숨깁니다');
    }
  };

  // ============ 소리 블록 ============
  Blockly.Blocks['sound_play'] = {
    init: function() {
      this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
          ['띵', 'ding'],
          ['뿅', 'pop'],
          ['야호', 'yay'],
          ['경고', 'alert'],
        ]), 'SOUND')
        .appendField('소리 재생하기');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#D65CD6');
      this.setTooltip('소리를 재생합니다');
    }
  };

  // ============ 제어 블록 ============
  Blockly.Blocks['control_wait'] = {
    init: function() {
      this.appendValueInput('SECONDS')
        .setCheck('Number');
      this.appendDummyInput()
        .appendField('초 기다리기');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FFAB19');
      this.setTooltip('지정한 시간만큼 기다립니다');
    }
  };

  Blockly.Blocks['control_repeat'] = {
    init: function() {
      this.appendValueInput('TIMES')
        .setCheck('Number');
      this.appendDummyInput()
        .appendField('번 반복하기');
      this.appendStatementInput('DO')
        .setCheck(null);
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FFAB19');
      this.setTooltip('지정한 횟수만큼 반복합니다');
    }
  };

  Blockly.Blocks['control_forever'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('무한 반복하기');
      this.appendStatementInput('DO')
        .setCheck(null);
      this.setPreviousStatement(true, null);
      this.setColour('#FFAB19');
      this.setTooltip('계속 반복합니다');
    }
  };

  Blockly.Blocks['control_if'] = {
    init: function() {
      this.appendValueInput('CONDITION')
        .setCheck('Boolean')
        .appendField('만약');
      this.appendDummyInput()
        .appendField('라면');
      this.appendStatementInput('DO')
        .setCheck(null);
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FFAB19');
      this.setTooltip('조건이 참이면 실행합니다');
    }
  };

  Blockly.Blocks['control_if_else'] = {
    init: function() {
      this.appendValueInput('CONDITION')
        .setCheck('Boolean')
        .appendField('만약');
      this.appendDummyInput()
        .appendField('라면');
      this.appendStatementInput('DO')
        .setCheck(null);
      this.appendDummyInput()
        .appendField('아니면');
      this.appendStatementInput('ELSE')
        .setCheck(null);
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FFAB19');
      this.setTooltip('조건에 따라 다르게 실행합니다');
    }
  };

  Blockly.Blocks['control_repeat_until'] = {
    init: function() {
      this.appendValueInput('CONDITION')
        .setCheck('Boolean');
      this.appendDummyInput()
        .appendField('까지 반복하기');
      this.appendStatementInput('DO')
        .setCheck(null);
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FFAB19');
      this.setTooltip('조건이 참이 될 때까지 반복합니다');
    }
  };

  // ============ 감지 블록 ============
  Blockly.Blocks['sensing_touching'] = {
    init: function() {
      this.appendDummyInput()
        .appendField(new Blockly.FieldDropdown([
          ['마우스 포인터', 'mouse'],
          ['가장자리', 'edge'],
          ['다른 캐릭터', 'sprite'],
        ]), 'OBJECT')
        .appendField('에 닿았는가?');
      this.setOutput(true, 'Boolean');
      this.setColour('#5CB1D6');
      this.setTooltip('무언가에 닿았는지 확인합니다');
    }
  };

  Blockly.Blocks['sensing_ask'] = {
    init: function() {
      this.appendValueInput('QUESTION')
        .setCheck('String');
      this.appendDummyInput()
        .appendField('라고 묻고 기다리기');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#5CB1D6');
      this.setTooltip('질문하고 대답을 기다립니다');
    }
  };

  Blockly.Blocks['sensing_answer'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('대답');
      this.setOutput(true, 'String');
      this.setColour('#5CB1D6');
      this.setTooltip('사용자의 대답');
    }
  };

  // ============ 연산 블록 ============
  Blockly.Blocks['operator_add'] = {
    init: function() {
      this.appendValueInput('A')
        .setCheck('Number');
      this.appendDummyInput()
        .appendField('+');
      this.appendValueInput('B')
        .setCheck('Number');
      this.setInputsInline(true);
      this.setOutput(true, 'Number');
      this.setColour('#59C059');
      this.setTooltip('두 수를 더합니다');
    }
  };

  Blockly.Blocks['operator_subtract'] = {
    init: function() {
      this.appendValueInput('A')
        .setCheck('Number');
      this.appendDummyInput()
        .appendField('-');
      this.appendValueInput('B')
        .setCheck('Number');
      this.setInputsInline(true);
      this.setOutput(true, 'Number');
      this.setColour('#59C059');
      this.setTooltip('두 수를 뺍니다');
    }
  };

  Blockly.Blocks['operator_multiply'] = {
    init: function() {
      this.appendValueInput('A')
        .setCheck('Number');
      this.appendDummyInput()
        .appendField('×');
      this.appendValueInput('B')
        .setCheck('Number');
      this.setInputsInline(true);
      this.setOutput(true, 'Number');
      this.setColour('#59C059');
      this.setTooltip('두 수를 곱합니다');
    }
  };

  Blockly.Blocks['operator_divide'] = {
    init: function() {
      this.appendValueInput('A')
        .setCheck('Number');
      this.appendDummyInput()
        .appendField('÷');
      this.appendValueInput('B')
        .setCheck('Number');
      this.setInputsInline(true);
      this.setOutput(true, 'Number');
      this.setColour('#59C059');
      this.setTooltip('두 수를 나눕니다');
    }
  };

  Blockly.Blocks['operator_random'] = {
    init: function() {
      this.appendValueInput('FROM')
        .setCheck('Number');
      this.appendValueInput('TO')
        .setCheck('Number')
        .appendField('부터');
      this.appendDummyInput()
        .appendField('사이의 난수');
      this.setInputsInline(true);
      this.setOutput(true, 'Number');
      this.setColour('#59C059');
      this.setTooltip('범위 내의 무작위 수');
    }
  };

  Blockly.Blocks['operator_gt'] = {
    init: function() {
      this.appendValueInput('A')
        .setCheck('Number');
      this.appendDummyInput()
        .appendField('>');
      this.appendValueInput('B')
        .setCheck('Number');
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour('#59C059');
      this.setTooltip('A가 B보다 큰지 비교');
    }
  };

  Blockly.Blocks['operator_lt'] = {
    init: function() {
      this.appendValueInput('A')
        .setCheck('Number');
      this.appendDummyInput()
        .appendField('<');
      this.appendValueInput('B')
        .setCheck('Number');
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour('#59C059');
      this.setTooltip('A가 B보다 작은지 비교');
    }
  };

  Blockly.Blocks['operator_equals'] = {
    init: function() {
      this.appendValueInput('A')
        .setCheck(['Number', 'String']);
      this.appendDummyInput()
        .appendField('=');
      this.appendValueInput('B')
        .setCheck(['Number', 'String']);
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour('#59C059');
      this.setTooltip('두 값이 같은지 비교');
    }
  };

  Blockly.Blocks['operator_and'] = {
    init: function() {
      this.appendValueInput('A')
        .setCheck('Boolean');
      this.appendDummyInput()
        .appendField('그리고');
      this.appendValueInput('B')
        .setCheck('Boolean');
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour('#59C059');
      this.setTooltip('둘 다 참이면 참');
    }
  };

  Blockly.Blocks['operator_or'] = {
    init: function() {
      this.appendValueInput('A')
        .setCheck('Boolean');
      this.appendDummyInput()
        .appendField('또는');
      this.appendValueInput('B')
        .setCheck('Boolean');
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour('#59C059');
      this.setTooltip('하나라도 참이면 참');
    }
  };

  Blockly.Blocks['operator_not'] = {
    init: function() {
      this.appendValueInput('OPERAND')
        .setCheck('Boolean');
      this.appendDummyInput()
        .appendField('이(가) 아니다');
      this.setInputsInline(true);
      this.setOutput(true, 'Boolean');
      this.setColour('#59C059');
      this.setTooltip('참이면 거짓, 거짓이면 참');
    }
  };

  Blockly.Blocks['operator_join'] = {
    init: function() {
      this.appendValueInput('A')
        .setCheck('String');
      this.appendDummyInput()
        .appendField('와(과)');
      this.appendValueInput('B')
        .setCheck('String');
      this.appendDummyInput()
        .appendField('결합하기');
      this.setInputsInline(true);
      this.setOutput(true, 'String');
      this.setColour('#59C059');
      this.setTooltip('두 문자열을 연결');
    }
  };

  // ============ 변수 블록 ============
  Blockly.Blocks['variables_set'] = {
    init: function() {
      this.appendValueInput('VALUE')
        .setCheck(null)
        .appendField(new Blockly.FieldTextInput('변수'), 'VAR')
        .appendField('을(를)');
      this.appendDummyInput()
        .appendField('(으)로 정하기');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FF8C1A');
      this.setTooltip('변수에 값을 저장합니다');
    }
  };

  Blockly.Blocks['variables_change'] = {
    init: function() {
      this.appendValueInput('VALUE')
        .setCheck('Number')
        .appendField(new Blockly.FieldTextInput('변수'), 'VAR')
        .appendField('을(를)');
      this.appendDummyInput()
        .appendField('만큼 바꾸기');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#FF8C1A');
      this.setTooltip('변수 값을 바꿉니다');
    }
  };

  Blockly.Blocks['variables_get'] = {
    init: function() {
      this.appendDummyInput()
        .appendField(new Blockly.FieldTextInput('변수'), 'VAR');
      this.setOutput(true, null);
      this.setColour('#FF8C1A');
      this.setTooltip('변수 값을 가져옵니다');
    }
  };

  // ============ 하드웨어 (아두이노) 블록 ============
  Blockly.Blocks['hw_pin_mode'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('핀')
        .appendField(new Blockly.FieldNumber(13, 0, 53, 1), 'PIN')
        .appendField('모드를')
        .appendField(new Blockly.FieldDropdown([
          ['출력(OUTPUT)', 'OUTPUT'],
          ['입력(INPUT)', 'INPUT'],
          ['입력 풀업(INPUT_PULLUP)', 'INPUT_PULLUP'],
        ]), 'MODE')
        .appendField('(으)로 설정');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#00979D');
      this.setTooltip('핀의 입출력 모드를 설정합니다');
    }
  };

  Blockly.Blocks['hw_digital_write'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('디지털 핀')
        .appendField(new Blockly.FieldNumber(13, 0, 53, 1), 'PIN')
        .appendField('에')
        .appendField(new Blockly.FieldDropdown([
          ['켜기(HIGH)', '1'],
          ['끄기(LOW)', '0'],
        ]), 'VALUE')
        .appendField('쓰기');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#00979D');
      this.setTooltip('디지털 핀에 HIGH 또는 LOW를 씁니다 (LED 켜기/끄기)');
    }
  };

  Blockly.Blocks['hw_analog_write'] = {
    init: function() {
      this.appendValueInput('VALUE')
        .setCheck('Number')
        .appendField('PWM 핀')
        .appendField(new Blockly.FieldNumber(9, 0, 53, 1), 'PIN')
        .appendField('에');
      this.appendDummyInput()
        .appendField('쓰기 (0~255)');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#00979D');
      this.setTooltip('PWM 핀에 0~255 사이 값을 씁니다 (LED 밝기 조절)');
    }
  };

  Blockly.Blocks['hw_digital_read'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('디지털 핀')
        .appendField(new Blockly.FieldNumber(2, 0, 53, 1), 'PIN')
        .appendField('읽기');
      this.setOutput(true, 'Number');
      this.setColour('#00979D');
      this.setTooltip('디지털 핀의 값을 읽습니다 (0 또는 1)');
    }
  };

  Blockly.Blocks['hw_analog_read'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('아날로그 핀 A')
        .appendField(new Blockly.FieldNumber(0, 0, 15, 1), 'PIN')
        .appendField('읽기');
      this.setOutput(true, 'Number');
      this.setColour('#00979D');
      this.setTooltip('아날로그 핀의 값을 읽습니다 (0~1023)');
    }
  };

  Blockly.Blocks['hw_servo'] = {
    init: function() {
      this.appendValueInput('ANGLE')
        .setCheck('Number')
        .appendField('서보모터 핀')
        .appendField(new Blockly.FieldNumber(9, 0, 53, 1), 'PIN')
        .appendField('를');
      this.appendDummyInput()
        .appendField('도로 회전');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#00979D');
      this.setTooltip('서보모터 각도를 설정합니다 (0~180도)');
    }
  };

  Blockly.Blocks['hw_tone'] = {
    init: function() {
      this.appendValueInput('FREQ')
        .setCheck('Number')
        .appendField('부저 핀')
        .appendField(new Blockly.FieldNumber(8, 0, 53, 1), 'PIN')
        .appendField('에');
      this.appendValueInput('DURATION')
        .setCheck('Number')
        .appendField('Hz 소리');
      this.appendDummyInput()
        .appendField('ms 동안 재생');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#00979D');
      this.setTooltip('부저로 소리를 재생합니다');
    }
  };

  Blockly.Blocks['hw_no_tone'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('부저 핀')
        .appendField(new Blockly.FieldNumber(8, 0, 53, 1), 'PIN')
        .appendField('소리 멈추기');
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#00979D');
      this.setTooltip('부저 소리를 멈춥니다');
    }
  };

  Blockly.Blocks['hw_led_blink'] = {
    init: function() {
      this.appendValueInput('TIMES')
        .setCheck('Number')
        .appendField('LED 핀')
        .appendField(new Blockly.FieldNumber(13, 0, 53, 1), 'PIN')
        .appendField('을(를)');
      this.appendValueInput('INTERVAL')
        .setCheck('Number')
        .appendField('번');
      this.appendDummyInput()
        .appendField('ms 간격으로 깜빡이기');
      this.setInputsInline(true);
      this.setPreviousStatement(true, null);
      this.setNextStatement(true, null);
      this.setColour('#00979D');
      this.setTooltip('LED를 지정한 횟수만큼 깜빡입니다');
    }
  };

  // ============ 값 블록 (숫자/텍스트) ============
  Blockly.Blocks['value_number'] = {
    init: function() {
      this.appendDummyInput()
        .appendField(new Blockly.FieldNumber(0), 'NUM');
      this.setOutput(true, 'Number');
      this.setColour('#59C059');
      this.setTooltip('숫자 값');
    }
  };

  Blockly.Blocks['value_text'] = {
    init: function() {
      this.appendDummyInput()
        .appendField('"')
        .appendField(new Blockly.FieldTextInput('안녕'), 'TEXT')
        .appendField('"');
      this.setOutput(true, 'String');
      this.setColour('#59C059');
      this.setTooltip('텍스트 값');
    }
  };
}

// 툴박스 정의 (카테고리별)
export const TOOLBOX = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: '이벤트',
      colour: '#FFBF00',
      contents: [
        { kind: 'block', type: 'event_start' },
        { kind: 'block', type: 'event_clicked' },
        { kind: 'block', type: 'event_key_pressed' },
      ],
    },
    {
      kind: 'category',
      name: '동작',
      colour: '#4C97FF',
      contents: [
        { kind: 'block', type: 'motion_move', inputs: { STEPS: { shadow: { type: 'value_number', fields: { NUM: 10 } } } } },
        { kind: 'block', type: 'motion_turn_right', inputs: { DEGREES: { shadow: { type: 'value_number', fields: { NUM: 15 } } } } },
        { kind: 'block', type: 'motion_turn_left', inputs: { DEGREES: { shadow: { type: 'value_number', fields: { NUM: 15 } } } } },
        { kind: 'block', type: 'motion_goto_xy', inputs: { X: { shadow: { type: 'value_number', fields: { NUM: 0 } } }, Y: { shadow: { type: 'value_number', fields: { NUM: 0 } } } } },
      ],
    },
    {
      kind: 'category',
      name: '형태',
      colour: '#9966FF',
      contents: [
        { kind: 'block', type: 'looks_say', inputs: { MESSAGE: { shadow: { type: 'value_text', fields: { TEXT: '안녕!' } } } } },
        { kind: 'block', type: 'looks_say_for_seconds', inputs: { MESSAGE: { shadow: { type: 'value_text', fields: { TEXT: '안녕!' } } }, SECONDS: { shadow: { type: 'value_number', fields: { NUM: 2 } } } } },
        { kind: 'block', type: 'looks_show' },
        { kind: 'block', type: 'looks_hide' },
      ],
    },
    {
      kind: 'category',
      name: '소리',
      colour: '#D65CD6',
      contents: [
        { kind: 'block', type: 'sound_play' },
      ],
    },
    {
      kind: 'category',
      name: '제어',
      colour: '#FFAB19',
      contents: [
        { kind: 'block', type: 'control_wait', inputs: { SECONDS: { shadow: { type: 'value_number', fields: { NUM: 1 } } } } },
        { kind: 'block', type: 'control_repeat', inputs: { TIMES: { shadow: { type: 'value_number', fields: { NUM: 10 } } } } },
        { kind: 'block', type: 'control_forever' },
        { kind: 'block', type: 'control_if' },
        { kind: 'block', type: 'control_if_else' },
        { kind: 'block', type: 'control_repeat_until' },
      ],
    },
    {
      kind: 'category',
      name: '감지',
      colour: '#5CB1D6',
      contents: [
        { kind: 'block', type: 'sensing_touching' },
        { kind: 'block', type: 'sensing_ask', inputs: { QUESTION: { shadow: { type: 'value_text', fields: { TEXT: '이름이 뭐야?' } } } } },
        { kind: 'block', type: 'sensing_answer' },
      ],
    },
    {
      kind: 'category',
      name: '연산',
      colour: '#59C059',
      contents: [
        { kind: 'block', type: 'operator_add' },
        { kind: 'block', type: 'operator_subtract' },
        { kind: 'block', type: 'operator_multiply' },
        { kind: 'block', type: 'operator_divide' },
        { kind: 'block', type: 'operator_random', inputs: { FROM: { shadow: { type: 'value_number', fields: { NUM: 1 } } }, TO: { shadow: { type: 'value_number', fields: { NUM: 10 } } } } },
        { kind: 'sep', gap: '20' },
        { kind: 'block', type: 'operator_gt' },
        { kind: 'block', type: 'operator_lt' },
        { kind: 'block', type: 'operator_equals' },
        { kind: 'sep', gap: '20' },
        { kind: 'block', type: 'operator_and' },
        { kind: 'block', type: 'operator_or' },
        { kind: 'block', type: 'operator_not' },
        { kind: 'sep', gap: '20' },
        { kind: 'block', type: 'operator_join' },
      ],
    },
    {
      kind: 'category',
      name: '변수',
      colour: '#FF8C1A',
      contents: [
        { kind: 'block', type: 'variables_set', inputs: { VALUE: { shadow: { type: 'value_number', fields: { NUM: 0 } } } } },
        { kind: 'block', type: 'variables_change', inputs: { VALUE: { shadow: { type: 'value_number', fields: { NUM: 1 } } } } },
        { kind: 'block', type: 'variables_get' },
      ],
    },
    {
      kind: 'sep',
    },
    {
      kind: 'category',
      name: '값',
      colour: '#59C059',
      contents: [
        { kind: 'block', type: 'value_number' },
        { kind: 'block', type: 'value_text' },
      ],
    },
    {
      kind: 'sep',
    },
    {
      kind: 'category',
      name: '하드웨어',
      colour: '#00979D',
      contents: [
        { kind: 'label', text: '--- 기본 설정 ---' },
        { kind: 'block', type: 'hw_pin_mode' },
        { kind: 'label', text: '--- 디지털 ---' },
        { kind: 'block', type: 'hw_digital_write' },
        { kind: 'block', type: 'hw_digital_read' },
        { kind: 'label', text: '--- 아날로그 ---' },
        { kind: 'block', type: 'hw_analog_write', inputs: { VALUE: { shadow: { type: 'value_number', fields: { NUM: 128 } } } } },
        { kind: 'block', type: 'hw_analog_read' },
        { kind: 'label', text: '--- LED ---' },
        { kind: 'block', type: 'hw_led_blink', inputs: { TIMES: { shadow: { type: 'value_number', fields: { NUM: 5 } } }, INTERVAL: { shadow: { type: 'value_number', fields: { NUM: 500 } } } } },
        { kind: 'label', text: '--- 서보모터 ---' },
        { kind: 'block', type: 'hw_servo', inputs: { ANGLE: { shadow: { type: 'value_number', fields: { NUM: 90 } } } } },
        { kind: 'label', text: '--- 부저 ---' },
        { kind: 'block', type: 'hw_tone', inputs: { FREQ: { shadow: { type: 'value_number', fields: { NUM: 440 } } }, DURATION: { shadow: { type: 'value_number', fields: { NUM: 500 } } } } },
        { kind: 'block', type: 'hw_no_tone' },
      ],
    },
  ],
};
