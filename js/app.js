// DOM Elements
const balanceAmount = document.getElementById('balance-amount');
const incomeAmount = document.getElementById('income-amount');
const expensesAmount = document.getElementById('expenses-amount');
const transactionsList = document.getElementById('transactions-list');
const addTransactionBtn = document.getElementById('add-transaction-btn');
const transactionModal = document.getElementById('transaction-modal');
const closeModalBtn = document.getElementById('close-modal');
const transactionForm = document.getElementById('transaction-form');
const textInput = document.getElementById('text');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const chartPeriod = document.getElementById('chart-period');

// State
let transactions = [];
let expenseChart;

// Initialize App
function init() {
    const savedTransactions = localStorage.getItem('transactions');
    if (savedTransactions) {
        transactions = JSON.parse(savedTransactions);
    } else {
        // Sample data for demonstration
        transactions = [
            { id: 1, text: 'Salary', amount: 4500, category: 'Salary', date: new Date().toISOString() },
            { id: 2, text: 'Groceries', amount: -150, category: 'Food', date: new Date().toISOString() },
            { id: 3, text: 'Rent', amount: -1200, category: 'Housing', date: new Date().toISOString() },
            { id: 4, text: 'Internet', amount: -60, category: 'Utilities', date: new Date().toISOString() }
        ];
        updateLocalStorage();
    }

    // Event Listeners
    addTransactionBtn.addEventListener('click', () => {
        transactionModal.classList.remove('hidden');
    });

    closeModalBtn.addEventListener('click', () => {
        transactionModal.classList.add('hidden');
    });

    // Close modal when clicking outside
    transactionModal.addEventListener('click', (e) => {
        if (e.target === transactionModal) {
            transactionModal.classList.add('hidden');
        }
    });

    transactionForm.addEventListener('submit', addTransaction);
    chartPeriod.addEventListener('change', updateChart);

    // Initial Render
    renderApp();
}

// Add Transaction
function addTransaction(e) {
    e.preventDefault();

    if (textInput.value.trim() === '' || amountInput.value.trim() === '') {
        alert('Please add a description and amount');
        return;
    }

    const transaction = {
        id: generateID(),
        text: textInput.value,
        amount: +amountInput.value,
        category: categoryInput.value,
        date: new Date().toISOString()
    };

    transactions.push(transaction);

    updateLocalStorage();
    renderApp();
    
    // Reset form and close modal
    textInput.value = '';
    amountInput.value = '';
    categoryInput.value = 'Salary';
    transactionModal.classList.add('hidden');
}

// Generate random ID
function generateID() {
    return Math.floor(Math.random() * 100000000);
}

// Delete Transaction
function removeTransaction(id) {
    transactions = transactions.filter(transaction => transaction.id !== id);
    updateLocalStorage();
    renderApp();
}

// Render the application (DOM and Chart)
function renderApp() {
    // Clear list
    transactionsList.innerHTML = '';
    
    // Sort transactions by date (newest first)
    const sortedTransactions = [...transactions].sort((a, b) => new Date(b.date) - new Date(a.date));
    
    sortedTransactions.forEach(addTransactionDOM);
    updateValues();
    updateChart();
}

// Add transactions to DOM list
function addTransactionDOM(transaction) {
    const sign = transaction.amount < 0 ? '-' : '+';
    const itemClass = transaction.amount < 0 ? 'minus' : 'plus';

    const li = document.createElement('li');
    li.classList.add('transaction-item', itemClass);

    li.innerHTML = `
        <div class="transaction-info">
            <span class="transaction-title">${transaction.text}</span>
            <span class="transaction-category">${transaction.category}</span>
        </div>
        <span class="transaction-amount ${itemClass}">${sign}$${Math.abs(transaction.amount).toFixed(2)}</span>
        <button class="delete-btn" onclick="removeTransaction(${transaction.id})">
            <i class="fas fa-trash"></i>
        </button>
    `;

    transactionsList.appendChild(li);
}

// Update the balance, income and expense
function updateValues() {
    const amounts = transactions.map(transaction => transaction.amount);

    const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);

    const income = amounts
        .filter(item => item > 0)
        .reduce((acc, item) => (acc += item), 0)
        .toFixed(2);

    const expense = (
        amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) * -1
    ).toFixed(2);

    balanceAmount.innerText = `$${total}`;
    incomeAmount.innerText = `$${income}`;
    expensesAmount.innerText = `$${expense}`;
}

// Update Local Storage
function updateLocalStorage() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Initialize and Update Chart.js
function updateChart() {
    const ctx = document.getElementById('expenseChart').getContext('2d');
    
    // Calculate expenses by category
    const expensesByCategory = {};
    
    transactions.forEach(t => {
        if (t.amount < 0) {
            if (expensesByCategory[t.category]) {
                expensesByCategory[t.category] += Math.abs(t.amount);
            } else {
                expensesByCategory[t.category] = Math.abs(t.amount);
            }
        }
    });

    const labels = Object.keys(expensesByCategory);
    const data = Object.values(expensesByCategory);

    // Modern vibrant colors
    const backgroundColors = [
        'rgba(59, 130, 246, 0.8)',   // Blue
        'rgba(239, 68, 68, 0.8)',    // Red
        'rgba(16, 185, 129, 0.8)',   // Green
        'rgba(245, 158, 11, 0.8)',   // Yellow
        'rgba(139, 92, 246, 0.8)',   // Purple
        'rgba(236, 72, 153, 0.8)',   // Pink
        'rgba(14, 165, 233, 0.8)'    // Light Blue
    ];

    if (expenseChart) {
        expenseChart.destroy();
    }

    // Default to show "No Expenses" if empty
    if (labels.length === 0) {
        labels.push('No Expenses');
        data.push(1);
        backgroundColors.length = 0;
        backgroundColors.push('rgba(255, 255, 255, 0.1)');
    }

    expenseChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: backgroundColors,
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '75%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: '#f8fafc',
                        font: {
                            family: 'Inter',
                            size: 12
                        },
                        padding: 20,
                        usePointStyle: true,
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(30, 41, 59, 0.9)',
                    titleFont: { family: 'Inter', size: 13 },
                    bodyFont: { family: 'Inter', size: 14, weight: 'bold' },
                    padding: 12,
                    cornerRadius: 8,
                    displayColors: true,
                    callbacks: {
                        label: function(context) {
                            if (context.label === 'No Expenses') return ' $0.00';
                            let label = context.label || '';
                            if (label) {
                                label += ': ';
                            }
                            if (context.parsed !== null) {
                                label += new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(context.parsed);
                            }
                            return label;
                        }
                    }
                }
            }
        }
    });
}

// Start app
init();
