// Funções do dashboard

// Mostrar dashboard baseado no tipo de usuário
function showDashboard(userType) {
    if (userType === 'atleta') {
        showScreen('atletaDashboard');
        initAtletaDashboard();
    } else if (userType === 'professor') {
        showScreen('professorDashboard');
        initProfessorDashboard();
    }
}

// Inicializar dashboard do atleta
async function initAtletaDashboard() {
    const welcomeEl = document.getElementById('atletaWelcome');
    if (welcomeEl && window.appState.currentUser) {
        welcomeEl.textContent = `Olá, ${window.appState.currentUser.name}`;
    }
    
    // Verificar callback do Strava
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    if (code) {
        await handleStravaCallback(code);
    } else {
        await checkStravaConnection();
        await loadAthleteGoals();
    }
}

// Inicializar dashboard do professor
async function initProfessorDashboard() {
    const welcomeEl = document.getElementById('professorWelcome');
    if (welcomeEl && window.appState.currentUser) {
        welcomeEl.textContent = `Olá, ${window.appState.currentUser.name}`;
    }
    
    await loadAthletes();
    updateProfessorStats();
}

// Carregar objetivos do atleta
async function loadAthleteGoals() {
    if (!window.appState.currentUser) return;
    
    try {
        const goalsSnapshot = await database.ref(`users/${window.appState.currentUser.uid}/goals`).once('value');
        
        if (goalsSnapshot.exists()) {
            const goals = goalsSnapshot.val();
            updateGoalsUI(goals);
            updateProgressUI(goals);
        }
    } catch (error) {
        console.error('Erro ao carregar objetivos:', error);
    }
}

// Atualizar UI dos objetivos
function updateGoalsUI(goals) {
    const goalsList = document.getElementById('goalsList');
    
    if (goals) {
        goalsList.innerHTML = `
            <div class="goals-grid">
                <div class="goal-item">
                    <h4>Meta Semanal</h4>
                    <p class="goal-value">${goals.weeklyDistance} km</p>
                </div>
                ${goals.targetRace ? `
                    <div class="goal-item">
                        <h4>Prova Alvo</h4>
                        <p class="goal-value">${goals.targetRace}</p>
                        ${goals.raceDate ? `<small>${formatDate(goals.raceDate)}</small>` : ''}
                    </div>
                ` : ''}
            </div>
        `;
    } else {
        goalsList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-target"></i>
                <p>Nenhum objetivo definido</p>
                <small>Entre em contato com seu treinador para definir suas metas</small>
            </div>
        `;
    }
}

// Atualizar UI do progresso
function updateProgressUI(goals) {
    const progressCard = document.getElementById('progressCard');
    
    if (goals && goals.weeklyDistance && window.appState.activities.length > 0) {
        const weeklyProgress = calculateWeeklyProgress(goals.weeklyDistance);
        
        document.getElementById('progressText').textContent = `Meta: ${goals.weeklyDistance} km`;
        document.getElementById('progressPercent').textContent = `${weeklyProgress.toFixed(1)}%`;
        document.getElementById('progressFill').style.width = `${Math.min(weeklyProgress, 100)}%`;
        
        progressCard.style.display = 'block';
    } else {
        progressCard.style.display = 'none';
    }
}

// Calcular progresso semanal
function calculateWeeklyProgress(weeklyGoal) {
    if (!window.appState.activities.length) return 0;
    
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const weeklyDistance = window.appState.activities
        .filter(activity => new Date(activity.start_date) >= oneWeekAgo)
        .reduce((total, activity) => total + activity.distance, 0) / 1000;
    
    return (weeklyDistance / weeklyGoal) * 100;
}

// Atualizar UI das estatísticas
function updateStatsUI() {
    const weeklyActivitiesEl = document.getElementById('weeklyActivities');
    const totalDistanceEl = document.getElementById('totalDistance');
    const totalTimeEl = document.getElementById('totalTime');
    
    if (!window.appState.activities.length) {
        if (weeklyActivitiesEl) weeklyActivitiesEl.textContent = '0';
        if (totalDistanceEl) totalDistanceEl.textContent = '0 km';
        if (totalTimeEl) totalTimeEl.textContent = '0h 0m';
        return;
    }
    
    // Atividades da semana
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const weeklyActivities = window.appState.activities.filter(
        activity => new Date(activity.start_date) >= oneWeekAgo
    );
    
    // Totais
    const totalDistance = window.appState.activities.reduce((total, a) => total + a.distance, 0);
    const totalTime = window.appState.activities.reduce((total, a) => total + a.moving_time, 0);
    
    if (weeklyActivitiesEl) weeklyActivitiesEl.textContent = weeklyActivities.length;
    if (totalDistanceEl) totalDistanceEl.textContent = formatDistance(totalDistance);
    if (totalTimeEl) totalTimeEl.textContent = formatDuration(totalTime);
}

// Atualizar UI das atividades
function updateActivitiesUI() {
    const activitiesList = document.getElementById('activitiesList');
    
    if (!window.appState.activities.length) {
        activitiesList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-running"></i>
                <p>Nenhuma atividade encontrada</p>
                <small>Conecte sua conta Strava para ver suas atividades</small>
            </div>
        `;
        return;
    }
    
    const activitiesHTML = window.appState.activities.map(activity => `
        <div class="activity-item">
            <div class="activity-left">
                <div class="activity-icon">
                    <i class="fas fa-running"></i>
                </div>
                <div class="activity-info">
                    <h4>${activity.name}</h4>
                    <p>${formatDate(activity.start_date)} • ${activity.type}</p>
                </div>
            </div>
            <div class="activity-stats">
                <p>${formatDistance(activity.distance)}</p>
                <p>${formatDuration(activity.moving_time)}</p>
            </div>
        </div>
    `).join('');
    
    activitiesList.innerHTML = activitiesHTML;
}

// Carregar atletas (para professor)
async function loadAthletes() {
    if (!window.appState.currentUser) return;
    
    try {
        const usersSnapshot = await database.ref('users').once('value');
        
        if (usersSnapshot.exists()) {
            const users = usersSnapshot.val();
            const athletes = [];
            
            for (const [uid, userData] of Object.entries(users)) {
                if (userData.type === 'atleta') {
                    // Carregar dados adicionais do atleta
                    const [goalsSnapshot, stravaSnapshot] = await Promise.all([
                        database.ref(`users/${uid}/goals`).once('value'),
                        database.ref(`users/${uid}/strava`).once('value')
                    ]);
                    
                    athletes.push({
                        uid,
                        ...userData,
                        goals: goalsSnapshot.exists() ? goalsSnapshot.val() : null,
                        strava: stravaSnapshot.exists() ? stravaSnapshot.val() : null
                    });
                }
            }
            
            window.appState.athletes = athletes;
            updateAthletesUI();
        }
    } catch (error) {
        console.error('Erro ao carregar atletas:', error);
    }
}

// Atualizar UI dos atletas
function updateAthletesUI() {
    const athletesList = document.getElementById('athletesList');
    const athletesSummary = document.getElementById('athletesSummary');
    
    if (!window.appState.athletes.length) {
        athletesList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-users"></i>
                <p>Nenhum atleta cadastrado</p>
                <small>Comece adicionando seus primeiros atletas à plataforma</small>
                <button class="btn-primary" onclick="showAddAthleteModal()">
                    <i class="fas fa-plus"></i> Adicionar Primeiro Atleta
                </button>
            </div>
        `;
        
        if (athletesSummary) {
            athletesSummary.innerHTML = `
                <div class="empty-state">
                    <p>Nenhum atleta cadastrado ainda.</p>
                </div>
            `;
        }
        return;
    }
    
    // Lista de atletas
    const athletesHTML = window.appState.athletes.map(athlete => `
        <div class="athlete-card">
            <div class="athlete-header">
                <div class="athlete-info">
                    <h4>${athlete.name}</h4>
                    <p>${athlete.email}</p>
                </div>
                <div class="athlete-badges">
                    ${athlete.strava ? '<span class="badge strava"><i class="fab fa-strava"></i> Strava</span>' : ''}
                </div>
            </div>
            
            <div class="athlete-goals">
                ${athlete.goals ? `
                    <div class="goal-item">
                        <span>Meta Semanal:</span>
                        <span>${athlete.goals.weeklyDistance} km</span>
                    </div>
                    ${athlete.goals.targetRace ? `
                        <div class="goal-item">
                            <span>Prova Alvo:</span>
                            <span>${athlete.goals.targetRace}</span>
                        </div>
                    ` : ''}
                ` : `
                    <div class="alert">
                        <i class="fas fa-exclamation-triangle"></i>
                        Nenhum objetivo definido
                    </div>
                `}
            </div>
            
            <div class="athlete-actions">
                <button onclick="openGoalsModal('${athlete.uid}', '${athlete.name}')">
                    <i class="fas fa-target"></i> Objetivos
                </button>
                <button>
                    <i class="fas fa-calendar-alt"></i> Treinos
                </button>
            </div>
        </div>
    `).join('');
    
    athletesList.innerHTML = athletesHTML;
    
    // Resumo dos atletas
    if (athletesSummary) {
        const summaryHTML = window.appState.athletes.map(athlete => `
            <div class="athlete-summary-item">
                <div class="athlete-left">
                    <div class="athlete-avatar">
                        <i class="fas fa-user"></i>
                    </div>
                    <div class="athlete-info">
                        <h4>${athlete.name}</h4>
                        <p>${athlete.email}</p>
                    </div>
                </div>
                <div class="athlete-badges">
                    ${athlete.strava ? '<span class="badge strava">Strava</span>' : ''}
                    ${athlete.goals ? '<span class="badge">Objetivos</span>' : ''}
                </div>
            </div>
        `).join('');
        
        athletesSummary.innerHTML = summaryHTML;
    }
}

// Atualizar estatísticas do professor
function updateProfessorStats() {
    const totalAthletesEl = document.getElementById('totalAthletes');
    const stravaConnectedEl = document.getElementById('stravaConnected');
    const withGoalsEl = document.getElementById('withGoals');
    
    if (totalAthletesEl) totalAthletesEl.textContent = window.appState.athletes.length;
    if (stravaConnectedEl) {
        stravaConnectedEl.textContent = window.appState.athletes.filter(a => a.strava).length;
    }
    if (withGoalsEl) {
        withGoalsEl.textContent = window.appState.athletes.filter(a => a.goals).length;
    }
}

// Adicionar atleta
async function addAthlete(name, email, phone) {
    try {
        showLoading(true);
        
        // Criar entrada para o atleta (simulado - em produção seria via convite)
        const athleteRef = database.ref('athletes').push();
        await athleteRef.set({
            name,
            email,
            phone,
            professorId: window.appState.currentUser.uid,
            createdAt: new Date().toISOString(),
            status: 'pending'
        });
        
        showSuccess('Atleta adicionado com sucesso!');
        await loadAthletes();
        
    } catch (error) {
        console.error('Erro ao adicionar atleta:', error);
        showError('Erro ao adicionar atleta');
    } finally {
        showLoading(false);
    }
}

// Definir objetivos para atleta
async function setAthleteGoals(athleteUid, goals) {
    try {
        showLoading(true);
        
        await database.ref(`users/${athleteUid}/goals`).set({
            ...goals,
            setBy: window.appState.currentUser.uid,
            setAt: new Date().toISOString()
        });
        
        showSuccess('Objetivos definidos com sucesso!');
        await loadAthletes();
        
    } catch (error) {
        console.error('Erro ao definir objetivos:', error);
        showError('Erro ao definir objetivos');
    } finally {
        showLoading(false);
    }
}
