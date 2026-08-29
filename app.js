// --- STATE MANAGEMENT & LOCAL STORAGE ---
const STORE_KEY = "BAIQIAO_WORKSPACE_DATA";

let appState = {
    flowers: 0,
    waterCurrent: 0,
    waterTarget: 1500,
    calories: [],
    todos: [],
    squats: 0,
    bills: [],
    memo: "",
    classes: [], // Teaching records
    englishIndex: 0
};

// Vocabulary Database
const vocabList = [
    { en: "Resilient", phonetic: "/rɪˈzɪliənt/", cn: "adj. 有韧性的；能快速复原的", kr: "회복력 있는", ex: "She is resilient enough to cope with stress." },
    { en: "Serendipity", phonetic: "/ˌserənˈdɪpəti/", cn: "n. 意外发现珍贵事物的运气", kr: "뜻밖의 행운", ex: "Finding this cafe was pure serendipity." },
    { en: "Luminous", phonetic: "/ˈluːmɪnəs/", cn: "adj. 发光的；明亮的", kr: "빛나는", ex: "The sky was luminous with stars." }
];

function loadState() {
    const data = localStorage.getItem(STORE_KEY);
    if (data) {
        appState = { ...appState, ...JSON.parse(data) };
    }
}

function saveState() {
    localStorage.setItem(STORE_KEY, JSON.stringify(appState));
    renderAll();
}

// Global Helper to add Flowers
window.addFlower = function() {
    appState.flowers += 1;
    alert("🎉 太棒了！收获 1 朵小红花！");
    saveState();
};

window.copyText = function(text) {
    navigator.clipboard.writeText(text);
    alert("📋 话术已复制到剪贴板！");
};

// --- INITIALIZATION ---
document.addEventListener("DOMContentLoaded", () => {
    loadState();
    setupNavigation();
    setupTabs();
    setupEventListeners();
    renderCalendar();
    renderAll();
});

// Sidebar Collapsible & Page Router
function setupNavigation() {
    const sidebar = document.getElementById("sidebar");
    const toggleBtn = document.getElementById("sidebarToggle");
    
    toggleBtn.addEventListener("click", () => {
        sidebar.classList.toggle("collapsed");
    });

    document.querySelectorAll(".nav-item").forEach(item => {
        item.addEventListener("click", () => {
            document.querySelectorAll(".nav-item").forEach(i => i.classList.remove("active"));
            document.querySelectorAll(".page-view").forEach(p => p.classList.remove("active"));
            
            item.classList.add("active");
            const targetPage = item.getAttribute("data-page");
            document.getElementById(targetPage).classList.add("active");
        });
    });
}

// Inner Tabs Handler
function setupTabs() {
    document.querySelectorAll(".tab-btn").forEach(btn => {
        btn.addEventListener("click", (e) => {
            const parent = e.target.closest(".page-view");
            parent.querySelectorAll(".tab-btn").forEach(t => t.classList.remove("active"));
            parent.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
            
            e.target.classList.add("active");
            const target = e.target.getAttribute("data-target");
            document.getElementById(target).classList.add("active");
        });
    });
}

// --- EVENT LISTENERS ---
function setupEventListeners() {
    // Page 1: Dice
    document.getElementById("btnDrawDice").addEventListener("click", () => {
        const results = ["大吉：今日必定发大财！", "上签：小新为你送来一块巧克比！", "中吉：适合喝一杯无糖奶茶！"];
        const rand = results[Math.floor(Math.random() * results.length)];
        document.getElementById("diceResult").innerText = rand;
    });

    document.getElementById("btnRedeemBoba").addEventListener("click", () => {
        if (appState.flowers >= 15) {
            appState.flowers -= 15;
            alert("💃 凭此券无罪吃一杯奶茶！小新买单（用白巧的钱包）！");
            saveState();
        } else {
            alert("🌸 朵朵小红花还不够 15 朵哦，继续加油！");
        }
    });

    // Page 2: Water
    document.querySelectorAll(".btn-cup").forEach(btn => {
        btn.addEventListener("click", () => {
            const amount = parseInt(btn.getAttribute("data-amount"));
            appState.waterCurrent += amount;
            saveState();
        });
    });

    // Page 2: Calories
    document.getElementById("btnAddFood").addEventListener("click", () => {
        const name = document.getElementById("foodNameInput").value;
        const cal = parseInt(document.getElementById("foodCalInput").value);
        if (name && cal) {
            appState.calories.push({ name, cal });
            document.getElementById("foodNameInput").value = "";
            document.getElementById("foodCalInput").value = "";
            saveState();
        }
    });

    // Page 3: Counter
    document.getElementById("btnSquatPlus").addEventListener("click", () => { appState.squats += 1; saveState(); });
    document.getElementById("btnSquatPlus10").addEventListener("click", () => { appState.squats += 10; saveState(); });
    document.getElementById("btnSquatReset").addEventListener("click", () => { appState.squats = 0; saveState(); });

    // Page 4: English
    document.getElementById("btnFlipCard").addEventListener("click", () => {
        document.getElementById("enCard").classList.toggle("flipped");
    });
    document.getElementById("btnNextWord").addEventListener("click", () => {
        appState.englishIndex = (appState.englishIndex + 1) % vocabList.length;
        renderEnglishCard();
    });

    // Page 8: Ledger
    document.getElementById("ledgerForm").addEventListener("submit", (e) => {
        e.preventDefault();
        const item = document.getElementById("billItem").value;
        const amount = parseFloat(document.getElementById("billAmount").value);
        if (item && amount) {
            appState.bills.push({ item, amount });
            document.getElementById("billItem").value = "";
            document.getElementById("billAmount").value = "";
            saveState();
        }
    });

    // Page 9: Memo
    document.getElementById("btnSaveMemo").addEventListener("click", () => {
        appState.memo = document.getElementById("memoText").value;
        saveState();
        alert("✍️ 灵感备忘录已保存！");
    });

    // Page 10: Class Modal
    const modal = document.getElementById("classModal");
    document.getElementById("btnOpenClassModal").addEventListener("click", () => modal.classList.remove("hidden"));
    document.getElementById("btnCloseClassModal").addEventListener("click", () => modal.classList.add("hidden"));
    
    document.getElementById("btnSaveClass").addEventListener("click", () => {
        const student = document.getElementById("mStudentName").value;
        const rate = parseFloat(document.getElementById("mRate").value);
        const hours = parseFloat(document.getElementById("mHours").value);
        const content = document.getElementById("mContent").value;
        
        if (student && rate && hours) {
            appState.classes.push({
                date: "2026-08-29",
                student, rate, hours, content,
                income: rate * hours,
                done: true
            });
            appState.flowers += 1; // Reward flower
            modal.classList.add("hidden");
            saveState();
        }
    });
}

// --- RENDER FUNCTIONS ---
function renderAll() {
    // P1
    document.getElementById("flowerCountDisplay").innerText = appState.flowers;

    // P2: Water
    document.getElementById("waterCurrentVal").innerText = appState.waterCurrent;
    const waterPct = Math.min(100, (appState.waterCurrent / appState.waterTarget) * 100);
    document.getElementById("waterFill").style.width = waterPct + "%";
    document.getElementById("waterRemainVal").innerText = Math.max(0, appState.waterTarget - appState.waterCurrent);

    // P2: Calories
    const totalCal = appState.calories.reduce((sum, item) => sum + item.cal, 0);
    document.getElementById("totalCalorieDisplay").innerText = totalCal;
    if (totalCal > 2000) {
        document.getElementById("shiroWarning").classList.remove("hidden");
    } else {
        document.getElementById("shiroWarning").classList.add("hidden");
    }

    const foodListEl = document.getElementById("foodList");
    foodListEl.innerHTML = appState.calories.map(c => `<li><span>${c.name}</span><b>${c.cal} kcal</b></li>`).join('');

    // P3
    document.getElementById("squatCount").innerText = appState.squats;

    // P4
    renderEnglishCard();

    // P8
    const totalExp = appState.bills.reduce((s, b) => s + b.amount, 0);
    document.getElementById("expenseDisplay").innerText = totalExp;
    document.getElementById("billList").innerHTML = appState.bills.map(b => `<li><span>${b.item}</span><b>-￥${b.amount}</b></li>`).join('');

    // P9
    document.getElementById("memoText").value = appState.memo || "";

    // P10
    renderTeacherDashboard();
}

function renderEnglishCard() {
    const cur = vocabList[appState.englishIndex];
    document.getElementById("cardEnWord").innerText = cur.en;
    document.getElementById("cardPhonetic").innerText = cur.phonetic;
    document.getElementById("cardCnMeaning").innerText = cur.cn;
    document.getElementById("cardKrMeaning").innerText = "韩语: " + cur.kr;
    document.getElementById("cardExample").innerText = `"${cur.ex}"`;
}

function renderCalendar() {
    const calGrid = document.getElementById("calGrid");
    calGrid.innerHTML = "";
    for (let i = 1; i <= 31; i++) {
        const dayEl = document.createElement("div");
        dayEl.className = "cal-day" + (i === 29 ? " active has-class" : "");
        dayEl.innerText = i;
        dayEl.addEventListener("click", () => {
            document.querySelectorAll(".cal-day").forEach(d => d.classList.remove("active"));
            dayEl.classList.add("active");
            document.getElementById("selectedDateTitle").innerText = `8月${i}日`;
        });
        calGrid.appendChild(dayEl);
    }
    document.getElementById("selectedDateTitle").innerText = "8月29日";
}

function renderTeacherDashboard() {
    const totalIncome = appState.classes.reduce((s, c) => s + c.income, 0);
    const totalHours = appState.classes.reduce((s, c) => s + c.hours, 0);
    
    document.getElementById("tEstIncome").innerText = totalIncome;
    document.getElementById("tUnpaidIncome").innerText = totalIncome;
    document.getElementById("tDoneHours").innerText = totalHours;

    const classListEl = document.getElementById("classList");
    classListEl.innerHTML = appState.classes.map(c => `
        <li>
            <div>
                <b>${c.student}</b> (${c.hours}小时)<br>
                <small>${c.content}</small>
            </div>
            <div style="text-align:right;">
                <b style="color:var(--bg-wood)">+￥${c.income}</b><br>
                <small>已打卡</small>
            </div>
        </li>
    `).join('');
}
