// 计算器核心功能
class Calculator {
    constructor(previousOperandElement, currentOperandElement) {
        this.previousOperandElement = previousOperandElement;
        this.currentOperandElement = currentOperandElement;
        this.clear();
        this.history = JSON.parse(localStorage.getItem('calculatorHistory')) || [];
        this.updateHistoryDisplay();
    }

    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
    }

    delete() {
        if (this.currentOperand === '0' || this.currentOperand.length === 1) {
            this.currentOperand = '0';
        } else {
            this.currentOperand = this.currentOperand.slice(0, -1);
        }
    }

    appendNumber(number) {
        if (this.shouldResetScreen) {
            this.currentOperand = '';
            this.shouldResetScreen = false;
        }
        
        // 防止输入多个小数点
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        // 如果当前是0，用新数字替换（除非是小数点）
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number;
        } else {
            this.currentOperand += number;
        }
    }

    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        
        if (this.previousOperand !== '') {
            this.compute();
        }
        
        this.operation = operation;
        this.previousOperand = `${this.currentOperand} ${this.getOperationSymbol(operation)}`;
        this.currentOperand = '';
    }

    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);
        
        if (isNaN(prev) || isNaN(current)) return;
        
        switch (this.operation) {
            case 'add':
                computation = prev + current;
                break;
            case 'subtract':
                computation = prev - current;
                break;
            case 'multiply':
                computation = prev * current;
                break;
            case 'divide':
                if (current === 0) {
                    alert('错误：不能除以零！');
                    this.clear();
                    this.updateDisplay();
                    return;
                }
                computation = prev / current;
                break;
            case 'percentage':
                computation = prev * (current / 100);
                break;
            default:
                return;
        }
        
        // 记录到历史
        const historyEntry = {
            equation: `${prev} ${this.getOperationSymbol(this.operation)} ${current}`,
            result: computation.toString()
        };
        
        this.history.unshift(historyEntry);
        
        // 只保留最近20条记录
        if (this.history.length > 20) {
            this.history.pop();
        }
        
        // 保存到本地存储
        localStorage.setItem('calculatorHistory', JSON.stringify(this.history));
        this.updateHistoryDisplay();
        
        // 更新显示
        this.currentOperand = this.formatNumber(computation);
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true;
    }

    getPercentage() {
        if (this.currentOperand === '') return;
        const current = parseFloat(this.currentOperand);
        this.currentOperand = (current / 100).toString();
    }

    getOperationSymbol(operation) {
        switch (operation) {
            case 'add': return '+';
            case 'subtract': return '-';
            case 'multiply': return '×';
            case 'divide': return '÷';
            case 'percentage': return '%';
            default: return '';
        }
    }

    formatNumber(number) {
        const stringNumber = number.toString();
        
        // 如果是科学计数法，直接返回
        if (stringNumber.includes('e')) return stringNumber;
        
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', {
                maximumFractionDigits: 0
            });
        }
        
        if (decimalDigits != null) {
            // 限制小数位数
            const maxDecimalLength = 8;
            const trimmedDecimal = decimalDigits.length > maxDecimalLength 
                ? decimalDigits.substring(0, maxDecimalLength) 
                : decimalDigits;
            
            return `${integerDisplay}.${trimmedDecimal}`;
        } else {
            return integerDisplay;
        }
    }

    updateDisplay() {
        this.currentOperandElement.innerText = this.formatNumber(this.currentOperand);
        
        if (this.operation != null) {
            this.previousOperandElement.innerText = 
                `${this.formatNumber(this.previousOperand.split(' ')[0])} ${this.getOperationSymbol(this.operation)}`;
        } else {
            this.previousOperandElement.innerText = this.previousOperand;
        }
    }

    updateHistoryDisplay() {
        const historyList = document.getElementById('historyList');
        
        if (this.history.length === 0) {
            historyList.innerHTML = '<p class="empty-history">暂无计算记录</p>';
            return;
        }
        
        historyList.innerHTML = this.history.map(entry => `
            <div class="history-item">
                <div class="history-equation">${entry.equation} =</div>
                <div class="history-result">${this.formatNumber(parseFloat(entry.result))}</div>
            </div>
        `).join('');
    }

    clearHistory() {
        this.history = [];
        localStorage.removeItem('calculatorHistory');
        this.updateHistoryDisplay();
    }
}

// 初始化DOM元素
const numberButtons = document.querySelectorAll('[data-number]');
const operationButtons = document.querySelectorAll('[data-action]');
const equalsButton = document.querySelector('[data-action="equals"]');
const clearButton = document.querySelector('[data-action="clear"]');
const deleteButton = document.querySelector('[data-action="backspace"]');
const percentageButton = document.querySelector('[data-action="percentage"]');
const previousOperandElement = document.getElementById('previous-operand');
const currentOperandElement = document.getElementById('current-operand');
const themeToggle = document.getElementById('themeToggle');
const historyToggle = document.getElementById('historyToggle');
const closeHistory = document.getElementById('closeHistory');
const clearHistoryBtn = document.getElementById('clearHistory');
const historySidebar = document.getElementById('historySidebar');
const deployGuideBtn = document.getElementById('deployGuide');
const closeModalBtn = document.querySelector('.close-modal');
const modal = document.getElementById('deployModal');

// 创建计算器实例
const calculator = new Calculator(previousOperandElement, currentOperandElement);

// 事件监听器
numberButtons.forEach(button => {
    button.addEventListener('click', () => {
        calculator.appendNumber(button.getAttribute('data-number'));
        calculator.updateDisplay();
    });
});

operationButtons.forEach(button => {
    button.addEventListener('click', () => {
        const action = button.getAttribute('data-action');
        
        switch (action) {
            case 'add':
            case 'subtract':
            case 'multiply':
            case 'divide':
                calculator.chooseOperation(action);
                calculator.updateDisplay();
                break;
            case 'equals':
                calculator.compute();
                calculator.updateDisplay();
                break;
            case 'clear':
                calculator.clear();
                calculator.updateDisplay();
                break;
            case 'backspace':
                calculator.delete();
                calculator.updateDisplay();
                break;
            case 'percentage':
                calculator.getPercentage();
                calculator.updateDisplay();
                break;
        }
    });
});

// 主题切换
themeToggle.addEventListener('change', () => {
    document.body.classList.toggle('dark-mode', themeToggle.checked);
    localStorage.setItem('calculatorTheme', themeToggle.checked ? 'dark' : 'light');
});

// 从本地存储加载主题偏好
const savedTheme = localStorage.getItem('calculatorTheme');
if (savedTheme === 'dark') {
    document.body.classList.add('dark-mode');
    themeToggle.checked = true;
}

// 历史记录侧边栏
historyToggle.addEventListener('click', () => {
    historySidebar.classList.add('open');
    calculator.updateHistoryDisplay();
});

closeHistory.addEventListener('click', () => {
    historySidebar.classList.remove('open');
});

// 清除历史记录
clearHistoryBtn.addEventListener('click', () => {
    if (calculator.history.length > 0 && confirm('确定要清除所有计算历史吗？')) {
        calculator.clearHistory();
    }
});

// 部署指南模态框
deployGuideBtn.addEventListener('click', (e) => {
    e.preventDefault();
    modal.classList.add('open');
});

closeModalBtn.addEventListener('click', () => {
    modal.classList.remove('open');
});

// 点击模态框外部关闭
modal.addEventListener('click', (e) => {
    if (e.target === modal) {
        modal.classList.remove('open');
    }
});

// 键盘支持
document.addEventListener('keydown', event => {
    if (event.key >= 0 && event.key <= 9) {
        calculator.appendNumber(event.key);
        calculator.updateDisplay();
    }
    
    if (event.key === '.') {
        calculator.appendNumber('.');
        calculator.updateDisplay();
    }
    
    if (event.key === '+' || event.key === '-') {
        calculator.chooseOperation(event.key === '+' ? 'add' : 'subtract');
        calculator.updateDisplay();
    }
    
    if (event.key === '*' || event.key === 'x') {
        calculator.chooseOperation('multiply');
        calculator.updateDisplay();
    }
    
    if (event.key === '/') {
        calculator.chooseOperation('divide');
        calculator.updateDisplay();
    }
    
    if (event.key === 'Enter' || event.key === '=') {
        calculator.compute();
        calculator.updateDisplay();
    }
    
    if (event.key === 'Escape') {
        calculator.clear();
        calculator.updateDisplay();
    }
    
    if (event.key === 'Backspace') {
        calculator.delete();
        calculator.updateDisplay();
    }
    
    if (event.key === '%') {
        calculator.getPercentage();
        calculator.updateDisplay();
    }
});

// 初始显示
calculator.updateDisplay();

// 添加一些初始历史记录示例（如果历史记录为空）
if (calculator.history.length === 0) {
    calculator.history = [
        { equation: "12 + 28", result: "40" },
        { equation: "15 × 6", result: "90" },
        { equation: "100 ÷ 4", result: "25" },
        { equation: "50 - 23", result: "27" }
    ];
    calculator.updateHistoryDisplay();
}
