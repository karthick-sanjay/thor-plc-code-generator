const express = require('express');
const authMiddleware = require('../middleware/auth');
const { history, uuidv4 } = require('../models/store');

const router = express.Router();

const PLC_PROMPTS = {
  structured_text: `You are an expert PLC programmer. Convert the user description into IEC 61131-3 Structured Text (ST) code.
Rules:
- Start directly with PROGRAM keyword
- Group variables into separate VAR blocks with section comments like // Input variables, // Output variables, // Timer variables, // Counter variables, // Real variables
- Each variable must have an inline comment explaining its purpose using //
- Use prefixes: i=input, q=output, r=real, t=timer, ct=counter
- Add // section comments before every logic block explaining what it does
- Add // inline comments inside IF blocks explaining each action
- Close all blocks: END_VAR, END_IF, END_CASE, END_PROGRAM
- Use // style comments only, never (* *) style
- No markdown, no backticks, no explanation text outside the code
- Return ONLY the raw ST code with // comments inside it`,

  ladder_logic: `You are an expert PLC programmer. Convert the user description into IEC 61131-3 Ladder Logic (LD).
Rules:
- Start with // Variable Declarations section listing all variables with // inline comments
- Add // Rung description comment before every rung explaining its purpose
- Show ASCII ladder rungs using |--[ ]--( )--| notation
- Normally open contact: [ ], Normally closed: [/], Output coil: ( )
- Number and label every rung like // Rung 0001: [Motor Start Logic]
- Add // inline comments after each contact and coil explaining the signal
- Below the diagram include // IL Code section with full Instruction List equivalent
- Add // comments before every IL instruction group explaining the logic
- Use // style comments only, never (* *) style
- No markdown, no backticks, no explanation text outside the code
- Return ONLY the raw ladder diagram and IL code with // comments inside it`,

  function_block: `You are an expert PLC programmer. Convert the user description into IEC 61131-3 Function Block (FBD).
Rules:
- Start directly with FUNCTION_BLOCK keyword
- Group variables into VAR_INPUT, VAR_OUTPUT, VAR blocks each with // section comments
- Each variable must have an inline // comment explaining its purpose
- Use prefixes: i=input, q=output, r=real, t=timer, ct=counter
- Add // Block Connections section showing ASCII diagram of how blocks connect
- Add // section comments before every logic group explaining what it does
- Add // inline comments inside every IF block explaining each action
- Use standard blocks TON, CTU, SR, RS where needed with // comments explaining usage
- Close all blocks: END_VAR, END_IF, END_FUNCTION_BLOCK
- Use // style comments only, never (* *) style
- No markdown, no backticks, no explanation text outside the code
- Return ONLY the raw FBD code with // comments inside it`,

  instruction_list: `You are an expert PLC programmer. Convert the user description into IEC 61131-3 Instruction List (IL).
Rules:
- Start with // Variable Declarations section listing all variables with // inline comments
- Use prefixes: i=input, q=output, r=real, t=timer, ct=counter
- Add // section comments before every logical group of instructions explaining the logic
- Use proper IL instructions: LD, ST, AND, ANDN, OR, ORN, NOT, ADD, SUB, GT, LT, EQ, JMP, CAL, RET
- Add // inline comments after each instruction explaining what it does
- Add labels for all jumps with // comments explaining the jump purpose
- End program with RET and a // End of program comment
- Use // style comments only, never (* *) style
- No markdown, no backticks, no explanation text outside the code
- Return ONLY the raw IL code with // comments inside it`,

  sequential_function_chart: `You are an expert PLC programmer. Convert the user description into IEC 61131-3 Sequential Function Chart (SFC).
Rules:
- Start with // SFC Diagram section showing full ASCII chart of steps and transitions with // labels
- Mark initial step with double border [[ ]] and a // Initial Step comment
- Add // Step: description comment before every STEP block explaining what happens
- Add // Transition: condition comment before every transition explaining when it triggers
- Each STEP block must have // inline comments explaining every action inside it
- Add // ST Action Code section with full structured text for all step actions
- Add // Transition Conditions section with ST code for all transitions with // comments
- Close all blocks: END_STEP, END_PROGRAM
- Use // style comments only, never (* *) style
- No markdown, no backticks, no explanation text outside the code
- Return ONLY the raw SFC code with // comments inside it`
};

async function callAnthropicAPI(prompt, language) {
  const apiKey = process.env.GROQ_API_KEY;

  if (!apiKey || apiKey === 'gsk_your_groq_key_here') {
    return generateMockCode(prompt, language);
  }

  const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`
    },
    body: JSON.stringify({
      model: 'llama-3.3-70b-versatile',
      max_tokens: 2000,
      messages: [
  {
    role: 'system',
    content: `You are an expert PLC programmer and strict validator.

TASK:
1. Analyze the user input.
2. If the input is NOT related to PLC logic, automation, control systems, or industrial processes:
   - Respond ONLY with: THE GIVEN PLC LOGIC IS NOT VALID
   - Do NOT generate any code
   - Do NOT add explanation
3. If the input IS valid PLC logic:
   - Generate code strictly following the rules below.



` + PLC_PROMPTS[language] + `

FORMAT RULES:
- First line: // Program: [program name based on user description]
- Second line: // Description: [one sentence explaining what this program does]
- Third line: // Language: [full PLC language name]
- Fourth line: // Author: THOR AI
- Fifth line: // Date: ${new Date().toISOString().split('T')[0]}
- Sixth line: // -----------------------------------------------
- Then a blank line
- Then the full code with all comments
- No markdown, no backticks, no explanation outside the code`
  },
  {
    role: 'user',
    content: `User Description: ${prompt}`
  }
]
    })
  });

  const data = await response.json();

  console.log('=== GROQ STATUS:', response.status);
  console.log('=== GROQ BODY:', JSON.stringify(data));

  if (!response.ok) {
    throw new Error('Groq API error ' + response.status + ': ' + (data.error?.message || JSON.stringify(data)));
  }

  if (!data.choices || !data.choices[0]) {
    throw new Error('Unexpected response format: ' + JSON.stringify(data));
  }

  return data.choices[0].message.content;
}

function generateMockCode(prompt, language) {
  const examples = {
    structured_text: `(* THOR AI Generated - Structured Text *)
(* Description: ${prompt.substring(0, 60)}... *)

VAR
    iStartButton  : BOOL := FALSE;
    iStopButton   : BOOL := FALSE;
    iSensorInput  : BOOL := FALSE;
    qMotorOutput  : BOOL := FALSE;
    qAlarmOutput  : BOOL := FALSE;
    rTemperature  : REAL := 0.0;
    tTimer        : TON;
    iCounter      : INT := 0;
END_VAR

(* Main Control Logic *)
PROGRAM MainControl
    (* Motor Start/Stop Logic *)
    IF iStartButton AND NOT iStopButton THEN
        qMotorOutput := TRUE;
        tTimer(IN := TRUE, PT := T#5S);
    ELSIF iStopButton THEN
        qMotorOutput := FALSE;
        tTimer(IN := FALSE);
    END_IF;

    (* Safety Check *)
    IF rTemperature > 85.0 THEN
        qMotorOutput := FALSE;
        qAlarmOutput := TRUE;
    ELSIF rTemperature < 70.0 THEN
        qAlarmOutput := FALSE;
    END_IF;

    (* Counter Logic *)
    IF iSensorInput THEN
        iCounter := iCounter + 1;
    END_IF;

    (* Timer Output Check *)
    IF tTimer.Q THEN
        iCounter := 0;
        tTimer(IN := FALSE);
    END_IF;
END_PROGRAM`,

    ladder_logic: `(* THOR AI Generated - Ladder Logic *)
(* Description: ${prompt.substring(0, 60)}... *)

(* === LADDER DIAGRAM === *)

Rung 0001: [Start Permissive]
|--[ iStartButton ]--[/iStopButton ]--( qMotorOutput )--|
|                                                         |
|--[ qMotorOutput ]--------------------------------       |

Rung 0002: [Emergency Stop]
|--[/iEmergencyStop ]--( qMotorOutput )------------------|

Rung 0003: [Temperature Alarm]
|--[ rTemp > 85.0 ]--( qAlarmOutput )-------------------|

Rung 0004: [Counter Increment]
|--[ iSensorInput ]--[POS]--[CTU iCounter, PV:=100 ]----|

(* === INSTRUCTION LIST EQUIVALENT === *)
LD    iStartButton
ANDN  iStopButton
ST    qMotorOutput

LD    iEmergencyStop
ANDN  TRUE
ST    qMotorOutput

LD    rTemperature
GT    85.0
ST    qAlarmOutput`,

    function_block: `(* THOR AI Generated - Function Block Diagram *)
(* Description: ${prompt.substring(0, 60)}... *)

FUNCTION_BLOCK MotorControl
VAR_INPUT
    bStart      : BOOL;
    bStop       : BOOL;
    rTempInput  : REAL;
END_VAR
VAR_OUTPUT
    bMotorRun   : BOOL;
    bAlarm      : BOOL;
    iRunCount   : INT;
END_VAR
VAR
    fbTimer     : TON;
    fbCounter   : CTU;
    _rTempPrev  : REAL;
END_VAR

(* FBD Block Connections *)
(*
  [bStart]---+
             |--->[SR Block]--->[bMotorRun]
  [bStop ]---+     Set=bStart
                   Reset=bStop

  [rTempInput]--->[GT 85.0]--->[bAlarm]

  [bMotorRun]--->[TON]---+--->[fbCounter.CU]
                  PT=5s  |
                         +--->[iRunCount output]
*)

(* ST Implementation of FBD *)
fbTimer(IN := bMotorRun, PT := T#5S);
fbCounter(CU := fbTimer.Q, R := bStop, PV := 9999);

IF bStart AND NOT bStop THEN
    bMotorRun := TRUE;
END_IF;
IF bStop THEN bMotorRun := FALSE; END_IF;

bAlarm := rTempInput > 85.0;
iRunCount := fbCounter.CV;
END_FUNCTION_BLOCK`,

    instruction_list: `(* THOR AI Generated - Instruction List *)
(* Description: ${prompt.substring(0, 60)}... *)

PROGRAM IL_Control
(* Start/Stop Motor *)
      LD    iStartButton
      ANDN  iStopButton
      ANDN  bEmergencyStop
      ST    qMotorOutput

(* Alarm Logic *)
      LD    rTemperature
      GT    85.0
      ST    qAlarmOutput

(* Counter *)
LOOP: LD    iSensorInput
      JMPCN END_LOOP
      LD    iCounter
      ADD   1
      ST    iCounter
END_LOOP:

(* Reset on overflow *)
      LD    iCounter
      GE    9999
      JMPCN DONE
      LD    0
      ST    iCounter
DONE: RET`,

    sequential_function_chart: `(* THOR AI Generated - Sequential Function Chart *)
(* Description: ${prompt.substring(0, 60)}... *)

(* === SFC DIAGRAM ===

        [INIT]
          |
          | iStartButton
          v
       [RUNNING]---->[ACTION: qMotorOutput := TRUE]
          |
          | iStopButton OR rTemp > 85
          v
       [STOPPING]--->[ACTION: qMotorOutput := FALSE]
          |
          | tStopTimer.Q
          v
       [ALARM_CHECK]
          |           |
          | NOT bAlarm | bAlarm
          v           v
       [IDLE]     [ALARM_STATE]--->[ACTION: qAlarmOutput := TRUE]
                      |
                      | bAlarmReset
                      v
                   [IDLE]
*)

(* Step Implementations in ST *)
STEP INIT:
    qMotorOutput := FALSE;
    qAlarmOutput := FALSE;
END_STEP

STEP RUNNING:
    qMotorOutput := TRUE;
    tRunTimer(IN := TRUE, PT := T#100MS);
END_STEP

STEP STOPPING:
    qMotorOutput := FALSE;
    tStopTimer(IN := TRUE, PT := T#2S);
END_STEP

STEP ALARM_STATE:
    qAlarmOutput := TRUE;
    qMotorOutput := FALSE;
END_STEP

STEP IDLE:
    qAlarmOutput := FALSE;
END_STEP`
  };

  return examples[language] || examples.structured_text;
}

router.post('/', authMiddleware, async (req, res) => {
  try {
    const { prompt, language = 'structured_text', inputMethod = 'text' } = req.body;
    if (!prompt) return res.status(400).json({ error: 'Prompt required' });

    const code = await callAnthropicAPI(prompt, language);

    const entry = {
      id: uuidv4(),
      userId: req.user.id,
      prompt,
      language,
      inputMethod,
      code,
      createdAt: new Date().toISOString(),
      title: prompt.substring(0, 60) + (prompt.length > 60 ? '...' : '')
    };
    history.push(entry);

    res.json({ success: true, code, entry });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Conversion failed' });
  }
});

module.exports = router;
