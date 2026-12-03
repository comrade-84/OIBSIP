const display = document.querySelector('#display');
const message = document.querySelector('#message');
let expression = '';

function render() { display.textContent = expression || '0'; }
function clearMessage() { message.textContent = ''; }

function parseExpression(input) {
  const tokens = input.match(/(?:\d+\.?\d*|\.\d+|[+\-*/])/g);
  if (!tokens || tokens.join('') !== input || !/\d/.test(input)) throw new Error('Enter a valid expression.');
  const values = [];
  const operators = [];
  const precedence = { '+': 1, '-': 1, '*': 2, '/': 2 };
  const apply = () => {
    const operator = operators.pop();
    const right = values.pop();
    const left = values.pop();
    if (operator === '/' && right === 0) throw new Error('Cannot divide by zero.');
    values.push(operator === '+' ? left + right : operator === '-' ? left - right : operator === '*' ? left * right : left / right);
  };
  tokens.forEach((token, index) => {
    if (!Number.isNaN(Number(token))) values.push(Number(token));
    else {
      if (index === 0 || index === tokens.length - 1) throw new Error('Complete the expression first.');
      while (operators.length && precedence[operators.at(-1)] >= precedence[token]) apply();
      operators.push(token);
    }
  });
  while (operators.length) apply();
  if (values.length !== 1 || !Number.isFinite(values[0])) throw new Error('Enter a valid expression.');
  return Number(values[0].toFixed(10));
}

function addValue(value) {
  clearMessage();
  if (value === '.' && (expression.split(/[+\-*/]/).at(-1) || '').includes('.')) return;
  if (/[+\-*/]/.test(value) && /[+\-*/]$/.test(expression)) expression = expression.slice(0, -1) + value;
  else expression += value;
  render();
}

document.querySelector('.keys').addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const { action } = button.dataset;
  if (action === 'clear') { expression = ''; clearMessage(); render(); }
  else if (action === 'backspace') { expression = expression.slice(0, -1); clearMessage(); render(); }
  else if (action === 'calculate') {
    try { expression = String(parseExpression(expression)); clearMessage(); render(); }
    catch (error) { message.textContent = error.message; }
  } else addValue(button.dataset.value);
});
document.addEventListener('keydown', (event) => {
  if (/[\d.+\-*/]/.test(event.key)) addValue(event.key);
  if (event.key === 'Enter' || event.key === '=') document.querySelector('[data-action="calculate"]').click();
  if (event.key === 'Backspace') document.querySelector('[data-action="backspace"]').click();
  if (event.key === 'Escape') document.querySelector('[data-action="clear"]').click();
});
