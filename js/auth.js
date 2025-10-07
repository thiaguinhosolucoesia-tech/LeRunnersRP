// Funções de autenticação

// Login do usuário
async function loginUser(email, password) {
    try {
        showLoading(true);
        const userCredential = await auth.signInWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Buscar dados do usuário no database
        const userSnapshot = await database.ref(`users/${user.uid}`).once('value');
        
        if (userSnapshot.exists()) {
            const userData = userSnapshot.val();
            window.appState.currentUser = {
                uid: user.uid,
                email: user.email,
                name: userData.name,
                type: userData.type
            };
            window.appState.userType = userData.type;
            
            showDashboard(userData.type);
            return true;
        } else {
            throw new Error('Dados do usuário não encontrados');
        }
    } catch (error) {
        console.error('Erro no login:', error);
        showError(getErrorMessage(error));
        return false;
    } finally {
        showLoading(false);
    }
}

// Registro de novo usuário
async function registerUser(name, email, password, userType) {
    try {
        showLoading(true);
        const userCredential = await auth.createUserWithEmailAndPassword(email, password);
        const user = userCredential.user;
        
        // Salvar dados do usuário no database
        await database.ref(`users/${user.uid}`).set({
            name: name,
            email: email,
            type: userType,
            createdAt: new Date().toISOString()
        });

        window.appState.currentUser = {
            uid: user.uid,
            email: user.email,
            name: name,
            type: userType
        };
        window.appState.userType = userType;
        
        showDashboard(userType);
        return true;
    } catch (error) {
        console.error('Erro no registro:', error);
        showError(getErrorMessage(error));
        return false;
    } finally {
        showLoading(false);
    }
}

// Logout do usuário
async function logout() {
    try {
        await auth.signOut();
        window.appState.currentUser = null;
        window.appState.userType = null;
        window.appState.athletes = [];
        window.appState.activities = [];
        window.appState.stravaConnected = false;
        window.appState.stravaData = null;
        
        showScreen('loginScreen');
    } catch (error) {
        console.error('Erro no logout:', error);
        showError('Erro ao fazer logout');
    }
}

// Verificar estado de autenticação
auth.onAuthStateChanged(async (user) => {
    if (user) {
        try {
            const userSnapshot = await database.ref(`users/${user.uid}`).once('value');
            
            if (userSnapshot.exists()) {
                const userData = userSnapshot.val();
                window.appState.currentUser = {
                    uid: user.uid,
                    email: user.email,
                    name: userData.name,
                    type: userData.type
                };
                window.appState.userType = userData.type;
                
                showDashboard(userData.type);
            } else {
                await auth.signOut();
                showScreen('loginScreen');
            }
        } catch (error) {
            console.error('Erro ao verificar usuário:', error);
            showScreen('loginScreen');
        }
    } else {
        showScreen('loginScreen');
    }
});

// Função para obter mensagem de erro amigável
function getErrorMessage(error) {
    switch (error.code) {
        case 'auth/user-not-found':
        case 'auth/wrong-password':
            return 'Email ou senha incorretos';
        case 'auth/email-already-in-use':
            return 'Este email já está em uso';
        case 'auth/weak-password':
            return 'A senha deve ter pelo menos 6 caracteres';
        case 'auth/invalid-email':
            return 'Email inválido';
        case 'auth/too-many-requests':
            return 'Muitas tentativas. Tente novamente mais tarde';
        default:
            return error.message || 'Erro desconhecido';
    }
}
