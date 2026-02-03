// Базовый URL API - используем прокси через nginx
const API_URL = '/api';

let history = JSON.parse(localStorage.getItem('calcHistory')) || [];

// Загрузка информации о контейнере
async function loadContainerInfo() {
    const infoSection = document.getElementById('container-info');
    infoSection.innerHTML = '<p class="loading">Загрузка данных...</p>';
    
    try {
        const response = await fetch(`${API_URL}/info`);
        if (!response.ok) throw new Error('Ошибка загрузки данных');
        
        const data = await response.json();
        infoSection.innerHTML = `
            <p><strong>Hostname:</strong> ${data.hostname}</p>
            <p><strong>Python версия:</strong> ${data.python_version}</p>
            <p><strong>Время:</strong> ${new Date(data.timestamp).toLocaleString('ru-RU')}</p>
        `;
    } catch (error) {
        infoSection.innerHTML = `<p class="error">Ошибка: ${error.message}</p>`;
        console.error('Error loading container info:', error);
    }
}

// Проверка здоровья приложения
async function checkHealth() {
    const healthSection = document.getElementById('health-status');
    healthSection.innerHTML = '<p class="loading">Проверка состояния...</p>';
    
    try {
        const response = await fetch(`${API_URL}/health`);
        if (!response.ok) throw new Error('Сервис недоступен');
        
        const data = await response.json();
        const statusClass = data.status === 'healthy' ? 'status-healthy' : 'status-unhealthy';
        healthSection.innerHTML = `
            <p><span class="${statusClass}">Статус: ${data.status.toUpperCase()}</span></p>
            <p><strong>Время проверки:</strong> ${new Date(data.timestamp).toLocaleString('ru-RU')}</p>
        `;
    } catch (error) {
        healthSection.innerHTML = `<p class="status-unhealthy">Ошибка: ${error.message}</p>`;
        console.error('Error checking health:', error);
    }
}

// Выполнение вычислений
async function calculate(operation) {
    const num1 = parseFloat(document.getElementById('num1').value);
    const num2 = parseFloat(document.getElementById('num2').value);
    const resultSection = document.getElementById('calc-result');
    
    if (isNaN(num1) || isNaN(num2)) {
        resultSection.innerHTML = '<p class="error">Пожалуйста, введите оба числа</p>';
        resultSection.classList.add('show');
        return;
    }
    
    resultSection.innerHTML = '<p class="loading">Вычисление...</p>';
    resultSection.classList.add('show');
    
    try {
        const url = `${API_URL}/${operation}?a=${num1}&b=${num2}`;
        const response = await fetch(url);
        const data = await response.json();
        
        if (response.ok) {
            const operationName = operation === 'multiply' ? 'Умножение' : 'Деление';
            const symbol = operation === 'multiply' ? '×' : '÷';
            
            resultSection.innerHTML = `
                <p class="success">
                    ${operationName}: ${data.a} ${symbol} ${data.b} = ${data.result}
                </p>
            `;
            
            // Добавляем в историю
            addToHistory({
                operation: operationName,
                a: data.a,
                b: data.b,
                result: data.result,
                timestamp: new Date().toISOString()
            });
        } else {
            resultSection.innerHTML = `<p class="error">Ошибка: ${data.error || 'Неизвестная ошибка'}</p>`;
        }
    } catch (error) {
        resultSection.innerHTML = `<p class="error">Ошибка соединения: ${error.message}</p>`;
        console.error('Error calculating:', error);
    }
}

// Добавление в историю
function addToHistory(item) {
    history.unshift(item);
    if (history.length > 10) {
        history = history.slice(0, 10);
    }
    localStorage.setItem('calcHistory', JSON.stringify(history));
    renderHistory();
}

// Отображение истории
function renderHistory() {
    const historySection = document.getElementById('history');
    
    if (history.length === 0) {
        historySection.innerHTML = '<p class="empty">История пуста</p>';
        return;
    }
    
    historySection.innerHTML = history.map(item => `
        <div class="history-item">
            <div class="timestamp">${new Date(item.timestamp).toLocaleString('ru-RU')}</div>
            <div class="operation">${item.operation}: ${item.a} ${item.operation === 'Умножение' ? '×' : '÷'} ${item.b} = ${item.result}</div>
        </div>
    `).join('');
}

// Очистка истории
function clearHistory() {
    history = [];
    localStorage.removeItem('calcHistory');
    renderHistory();
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    loadContainerInfo();
    checkHealth();
    renderHistory();
    
    // Автообновление каждые 30 секунд
    setInterval(() => {
        loadContainerInfo();
        checkHealth();
    }, 30000);
});
