// Arquivo principal da aplicação

// Variáveis globais
let selectedUserType = 'atleta';
let selectedAthleteUid = null;

// Inicialização da aplicação
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

// Inicializar aplicação
function initializeApp() {
    // Mostrar tela de login inicialmente
    showScreen('loginScreen');
    
    // Configurar tipo de usuário padrão
    updateUserTypeSelection('atleta');
}

// Configurar event listeners
function setupEventListeners() {
    // Forms de login e registro
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    document.getElementById('registerForm').addEventListener('submit', handleRegister);
    
    // Seleção de tipo de usuário
    document.querySelectorAll('.user-type-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const type = this.dataset.type;
            updateUserTypeSelection(type);
        });
    });
    
    // Forms de modais
    document.getElementById('addAthleteForm').addEventListener('submit', handleAddAthlete);
    document.getElementById('goalsForm').addEventListener('submit', handleSetGoals);
    
    // Fechar modais ao clicar fora
    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', function(e) {
            if (e.target === this) {
                closeAllModals();
            }
        });
    });
}

// Manipular login
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    const loginBtn = e.target.querySelector('button[type="submit"]');
    setButtonLoading(loginBtn, true);
    
    const success = await loginUser(email, password);
    
    setButtonLoading(loginBtn, false);
    
    if (success) {
        e.target.reset();
    }
}

// Manipular registro
async function handleRegister(e) {
    e.preventDefault();
    
    const name = document.getElementById('registerName').value;
    const email = document.getElementById('registerEmail').value;
    const password = document.getElementById('registerPassword').value;
    
    const registerBtn = e.target.querySelector('button[type="submit"]');
    setButtonLoading(registerBtn, true);
    
    const success = await registerUser(name, email, password, selectedUserType);
    
    setButtonLoading(registerBtn, false);
    
    if (success) {
        e.target.reset();
    }
}

// Manipular adição de atleta
async function handleAddAthlete(e) {
    e.preventDefault();
    
    const name = document.getElementById('athleteName').value;
    const email = document.getElementById('athleteEmail').value;
    const phone = document.getElementById('athletePhone').value;
    
    await addAthlete(name, email, phone);
    
    closeAddAthleteModal();
    e.target.reset();
}

// Manipular definição de objetivos
async function handleSetGoals(e) {
    e.preventDefault();
    
    if (!selectedAthleteUid) return;
    
    const weeklyDistance = parseFloat(document.getElementById('weeklyDistance').value);
    const targetRace = document.getElementById('targetRace').value;
    const raceDate = document.getElementById('raceDate').value;
    
    const goals = {
        weeklyDistance,
        targetRace: targetRace || null,
        raceDate: raceDate || null
    };
    
    await setAthleteGoals(selectedAthleteUid, goals);
    
    closeGoalsModal();
    e.target.reset();
}

// Funções de UI

// Mostrar tela
function showScreen(screenId) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    document.getElementById(screenId).classList.add('active');
}

// Mostrar/ocultar tabs de login
function showTab(tabName) {
    // Atualizar botões
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Atualizar conteúdo
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName + 'Tab').classList.add('active');
}

// Atualizar seleção de tipo de usuário
function updateUserTypeSelection(type) {
    selectedUserType = type;
    
    document.querySelectorAll('.user-type-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.querySelector(`[data-type="${type}"]`).classList.add('active');
}

// Mostrar tabs do dashboard do atleta
function showDashTab(tabName) {
    // Atualizar botões
    document.querySelectorAll('.dash-tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Atualizar conteúdo
    document.querySelectorAll('.dash-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    document.getElementById(tabName + 'Tab').classList.add('active');
}

// Mostrar tabs do dashboard do professor
function showProfTab(tabName) {
    // Atualizar botões
    document.querySelectorAll('.dash-tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Atualizar conteúdo
    document.querySelectorAll('.dash-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    if (tabName === 'overview') {
        document.getElementById('profOverviewTab').classList.add('active');
    } else {
        document.getElementById(tabName + 'Tab').classList.add('active');
    }
}

// Modais
function showAddAthleteModal() {
    document.getElementById('addAthleteModal').classList.add('active');
}

function closeAddAthleteModal() {
    document.getElementById('addAthleteModal').classList.remove('active');
}

function openGoalsModal(athleteUid, athleteName) {
    selectedAthleteUid = athleteUid;
    document.getElementById('goalsAthleteNome').textContent = athleteName;
    
    // Carregar objetivos existentes
    const athlete = window.appState.athletes.find(a => a.uid === athleteUid);
    if (athlete && athlete.goals) {
        document.getElementById('weeklyDistance').value = athlete.goals.weeklyDistance || '';
        document.getElementById('targetRace').value = athlete.goals.targetRace || '';
        document.getElementById('raceDate').value = athlete.goals.raceDate || '';
    }
    
    document.getElementById('goalsModal').classList.add('active');
}

function closeGoalsModal() {
    selectedAthleteUid = null;
    document.getElementById('goalsModal').classList.remove('active');
    document.getElementById('goalsForm').reset();
}

function closeAllModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.classList.remove('active');
    });
}

// Estados de loading
function showLoading(show) {
    const overlay = document.getElementById('loadingOverlay');
    if (show) {
        overlay.classList.add('active');
    } else {
        overlay.classList.remove('active');
    }
}

function setButtonLoading(button, loading) {
    if (loading) {
        button.classList.add('loading');
        button.disabled = true;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
    }
}

// Mensagens
function showError(message) {
    const errorEl = document.getElementById('errorMessage');
    if (errorEl) {
        errorEl.textContent = message;
        errorEl.style.display = 'block';
        
        setTimeout(() => {
            errorEl.style.display = 'none';
        }, 5000);
    } else {
        alert('Erro: ' + message);
    }
}

function showSuccess(message) {
    // Criar elemento de sucesso temporário
    const successEl = document.createElement('div');
    successEl.className = 'success-message';
    successEl.innerHTML = `
        <i class="fas fa-check-circle"></i>
        <span>${message}</span>
    `;
    
    // Adicionar ao body
    document.body.appendChild(successEl);
    
    // Posicionar no topo
    successEl.style.position = 'fixed';
    successEl.style.top = '20px';
    successEl.style.right = '20px';
    successEl.style.zIndex = '9999';
    successEl.style.maxWidth = '300px';
    
    // Remover após 3 segundos
    setTimeout(() => {
        if (successEl.parentNode) {
            successEl.parentNode.removeChild(successEl);
        }
    }, 3000);
}

// Utilitários
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Detectar dispositivo móvel
function isMobile() {
    return window.innerWidth <= 768;
}

// Ajustar layout para mobile
function adjustForMobile() {
    if (isMobile()) {
        document.body.classList.add('mobile');
    } else {
        document.body.classList.remove('mobile');
    }
}

// Listener para redimensionamento
window.addEventListener('resize', debounce(adjustForMobile, 250));

// Ajustar na inicialização
adjustForMobile();
