// State Matrix Initialization
let transactions = JSON.parse(localStorage.getItem('alfido_ledger')) || [];
let currentFilter = 'all';

// DOM Interceptors
const transactionForm = document.getElementById('transactionForm');
const descInput = document.getElementById('descInput');
const amountInput = document.getElementById('amountInput');
const typeInput = document.getElementById('typeInput');
const ledgerList = document.getElementById('ledgerList');

const netBalanceEl = document.getElementById('netBalance');
const totalIncomeEl = document.getElementById('totalIncome');
const totalExpensesEl = document.getElementById('totalExpenses');

const filterAllBtn = document.getElementById('filterAll');
const filterIncomeBtn = document.getElementById('filterIncome');
const filterExpenseBtn = document.getElementById('filterExpense');

// Calculation Engine
function calculateMetrics() {
    const income = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const net = income - expenses;

    // Direct DOM Token Updating
    netBalanceEl.textContent = `₹${net.toFixed(2)}`;
    totalIncomeEl.textContent = `+₹${income.toFixed(2)}`;
    totalExpensesEl.textContent = `-₹${expenses.toFixed(2)}`;

    // Toggle Net Colors based on positive/negative balances
    if (net < 0) {
        netBalanceEl.className = "text-3xl font-bold font-mono tracking-tight text-rose-400";
    } else if (net > 0) {
        netBalanceEl.className = "text-3xl font-bold font-mono tracking-tight text-emerald-400";
    } else {
        netBalanceEl.className = "text-3xl font-bold font-mono tracking-tight text-white";
    }
}

// Render Pipeline
function renderLedger() {
    ledgerList.innerHTML = '';

    const filteredTransactions = transactions.filter(t => {
        if (currentFilter === 'income') return t.type === 'income';
        if (currentFilter === 'expense') return t.type === 'expense';
        return true;
    });

    if (filteredTransactions.length === 0) {
        ledgerList.innerHTML = `
            <div class="flex flex-col items-center justify-center text-center p-8 text-gray-500 h-full">
                <i class="fa-solid fa-folder-open text-3xl mb-2 text-gray-700"></i>
                <p class="text-xs font-mono">No active metrics found matching query criteria.</p>
            </div>
        `;
        return;
    }

    filteredTransactions.forEach(t => {
        const item = document.createElement('li');
        const isIncome = t.type === 'income';
        
        item.className = `flex justify-between items-center bg-gray-950/80 border border-gray-800/60 p-4 rounded-xl animate-fade-in transition-all hover:border-gray-700`;
        item.innerHTML = `
            <div class="flex items-center gap-3">
                <div class="w-8 h-8 rounded-lg flex items-center justify-center text-xs ${isIncome ? 'bg-emerald-500/10 text-emerald-400' : 'bg-rose-500/10 text-rose-400'}">
                    <i class="fa-solid ${isIncome ? 'fa-arrow-trend-up' : 'fa-arrow-trend-down'}"></i>
                </div>
                <div>
                    <p class="text-sm font-medium text-white">${t.description}</p>
                    <p class="text-[10px] font-mono text-gray-500">${new Date(t.id).toLocaleDateString()}</p>
                </div>
            </div>
            <div class="flex items-center gap-4">
                <span class="font-mono text-sm font-semibold ${isIncome ? 'text-emerald-400' : 'text-rose-400'}">
                    ${isIncome ? '+' : '-'}₹${t.amount.toFixed(2)}
                </span>
                <button onclick="deleteTransaction(${t.id})" class="text-gray-600 hover:text-rose-400 p-1 rounded-lg hover:bg-rose-500/10 transition-all cursor-pointer">
                    <i class="fa-regular fa-trash-can text-xs"></i>
                </button>
            </div>
        `;
        ledgerList.appendChild(item);
    });
}

// State Modifications
transactionForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const transaction = {
        id: Date.now(),
        description: descInput.value.trim(),
        amount: parseFloat(amountInput.value),
        type: typeInput.value
    };

    transactions.unshift(transaction);
    syncState();
    
    // Clear Input Stream
    transactionForm.reset();
});

window.deleteTransaction = function(id) {
    transactions = transactions.filter(t => t.id !== id);
    syncState();
};

function syncState() {
    localStorage.setItem('alfido_ledger', JSON.stringify(transactions));
    calculateMetrics();
    renderLedger();
}

// View Filter Mechanics
function updateFilterUI(activeBtn, otherBtn1, otherBtn2, filterMode) {
    currentFilter = filterMode;
    
    activeBtn.className = "px-3 py-1.5 rounded-lg text-white bg-gray-800 shadow cursor-pointer transition-all";
    otherBtn1.className = "px-3 py-1.5 rounded-lg text-gray-400 hover:text-white cursor-pointer transition-all";
    otherBtn2.className = "px-3 py-1.5 rounded-lg text-gray-400 hover:text-white cursor-pointer transition-all";
    
    renderLedger();
}

filterAllBtn.addEventListener('click', () => updateFilterUI(filterAllBtn, filterIncomeBtn, filterExpenseBtn, 'all'));
filterIncomeBtn.addEventListener('click', () => updateFilterUI(filterIncomeBtn, filterAllBtn, filterExpenseBtn, 'income'));
filterExpenseBtn.addEventListener('click', () => updateFilterUI(filterExpenseBtn, filterAllBtn, filterIncomeBtn, 'expense'));

// Initial Engine Boot
calculateMetrics();
renderLedger();