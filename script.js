// -------------------- DOM ELEMENTS --------------------
const display = document.querySelector('.calculator-screen');
const buttons = document.querySelectorAll('.buttons button');
const themeToggle = document.getElementById('themeToggle');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.querySelector('.clear-history');

// -------------------- STATE --------------------
let inputValue = "";

// -------------------- SAFE CALCULATOR (NO EVAL) --------------------
function calculate(inputValue) {

    const operators = {
        '+': (a, b) => a + b,
        '-': (a, b) => a - b,
        '*': (a, b) => a * b,
        '/': (a, b) => b === 0 ? 'Error' : a / b,
        '%': (a, b) => (a * b) / 100
    };

    const precedence = op => (op === '+' || op === '-') ? 1 : 2;

    let values = [];
    let ops = [];
    let num = '';

    const applyOperator = () => {
        const a = values.pop();
        const b = values.pop();
        const op = ops.pop();
        const result = operators[op](a, b);
        if (result === 'Error' || isNaN(result)) throw Error();
        values.push(result);
    };

    for (let i = 0; i < inputValue.length; i++) {
        const ch = inputValue[i];

        if (!isNaN(ch) || ch === '.') {
            num += ch;
        } 
        else if (operators[ch]) {
            if (num === '') return 'Error';
            values.push(parseFloat(num));
            num = '';

            while (
                ops.length &&
                precedence(ops[ops.length - 1]) >= precedence(ch)
            ) {
                applyOperator();
            }

            ops.push(ch);
        }
    }

    if (num !== '') values.push(parseFloat(num));

    while (ops.length) applyOperator();

    return values[0];
}

// -------------------- HISTORY --------------------
function addToHistory(exp, result) {
    const li = document.createElement('li');
    li.textContent = `${exp} = ${result}`;
    historyList.prepend(li);
}

clearHistoryBtn.addEventListener('click', () => {
    historyList.innerHTML = '';
});

// -------------------- INPUT HANDLER --------------------
function handleInput(value) {

    if (value === 'AC' || value === 'Escape') {
        inputValue = '';
        display.value = '';
    }
    else if (value === 'DEL' || value === 'Backspace') {
        inputValue = inputValue.slice(0, -1);
        display.value = inputValue;
    }
    else if (value === '=' || value === 'Enter') {
        try {
            const result = calculate(inputValue);
            if (result === 'Error') throw Error();
            addToHistory(inputValue, result);
            inputValue = result.toString();
            display.value = inputValue;
        } catch {
            display.value = 'Error';
            inputValue = '';
        }
    }
    else if ((value >= '0' && value <= '9') || "+-*/.%".includes(value)) {
        inputValue += value;
        display.value = inputValue;
    }
}

// -------------------- BUTTON EVENTS --------------------
buttons.forEach(btn => {
    btn.addEventListener('click', () => handleInput(btn.innerText));
});

// -------------------- KEYBOARD EVENTS --------------------
document.addEventListener('keydown', e => {
    handleInput(e.key);
});

// -------------------- THEME TOGGLE --------------------
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('light');
    themeToggle.textContent =
        document.body.classList.contains('light') ? '🌞' : '🌙';
});

