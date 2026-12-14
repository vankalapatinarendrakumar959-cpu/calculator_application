'use strict';

const display = document.getElementById('display');
const buttons = document.querySelector('.buttons');

let expression = '';
let justCalculated = false;

function render() {
  display.value = expression || '0';
}

function appendValue(value) {
  const operators = ['+', '-', '*', '/', '%'];

  if (justCalculated && !operators.includes(value)) {
    expression = '';
  }
  justCalculated = false;

  if (/^[0-9]$/.test(value)) {
    // Avoid unnecessarily long leading-zero sequences.
    if (expression === '0') expression = '';
    expression += value;
    render();
    return;
  }

  if (value === '.') {
    const currentNumber = expression.split(/[+*/%-]/).pop();
    if (currentNumber.includes('.')) return;
    if (!currentNumber) expression += '0';
    expression += '.';
    render();
    return;
  }

  if (operators.includes(value)) {
    if (!expression && value !== '-') return;
    if (/[+*/%-]$/.test(expression)) {
      expression = expression.slice(0, -1);
    }
    expression += value;
    render();
  }
}

function clearDisplay() {
  expression = '';
  justCalculated = false;
  render();
}

function deleteLast() {
  expression = expression.slice(0, -1);
  justCalculated = false;
  render();
}

// Evaluate only a restricted arithmetic grammar; never execute JavaScript.
function calculate(expressionText) {
  const tokens = expressionText.match(/\d+(?:\.\d+)?|[+*/%()-]/g);
  if (!tokens || tokens.join('') !== expressionText.replace(/\s/g, '')) {
    throw new Error('Invalid expression');
  }

  let index = 0;

  function parseExpression() {
    let value = parseTerm();
    while (tokens[index] === '+' || tokens[index] === '-') {
      const operator = tokens[index++];
      const right = parseTerm();
      value = operator === '+' ? value + right : value - right;
    }
    return value;
  }

  function parseTerm() {
    let value = parseUnary();
    while (['*', '/', '%'].includes(tokens[index])) {
      const operator = tokens[index++];
      const right = parseUnary();
      if ((operator === '/' || operator === '%') && right === 0) {
        throw new Error('Cannot divide by zero');
      }
      if (operator === '*') value *= right;
      if (operator === '/') value /= right;
      if (operator === '%') value %= right;
    }
    return value;
  }

  function parseUnary() {
    if (tokens[index] === '+') {
      index++;
      return parseUnary();
    }
    if (tokens[index] === '-') {
      index++;
      return -parseUnary();
    }
    return parseNumber();
  }

  function parseNumber() {
    const token = tokens[index++];
    if (!token || !/^\d+(?:\.\d+)?$/.test(token)) {
      throw new Error('Invalid expression');
    }
    return Number(token);
  }

  const result = parseExpression();
  if (index !== tokens.length || !Number.isFinite(result)) {
    throw new Error('Invalid expression');
  }
  return result;
}

function calculateResult() {
  if (!expression) return;
  try {
    const result = calculate(expression);
    expression = String(Number(result.toPrecision(12)));
    justCalculated = true;
  } catch {
    expression = 'Error';
    justCalculated = true;
  }
  render();
}

buttons.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;

  const { action, value } = button.dataset;
  if (action === 'clear') clearDisplay();
  else if (action === 'delete') deleteLast();
  else if (action === 'calculate') calculateResult();
  else if (value !== undefined) appendValue(value);
});

document.addEventListener('keydown', (event) => {
  if (/^[0-9.+*/%-]$/.test(event.key)) {
    event.preventDefault();
    appendValue(event.key);
  } else if (event.key === 'Enter' || event.key === '=') {
    event.preventDefault();
    calculateResult();
  } else if (event.key === 'Backspace') {
    event.preventDefault();
    deleteLast();
  } else if (event.key === 'Escape' || event.key === 'Delete') {
    clearDisplay();
  }
});

render();
