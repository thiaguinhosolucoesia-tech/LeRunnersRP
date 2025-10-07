# LeRunners - Gestão de Atletas

Aplicação web para gestão de atletas e treinamentos com integração Firebase e Strava API.

## 🚀 Deploy Rápido no GitHub Pages

### 1. Fazer Upload para GitHub

1. **Crie um repositório no GitHub:**
   - Vá para [github.com](https://github.com) e faça login
   - Clique em "New repository"
   - Nome: `lerunners-app` (ou outro nome de sua escolha)
   - Marque como "Public"
   - Clique em "Create repository"

2. **Faça upload dos arquivos:**
   - Na página do repositório, clique em "uploading an existing file"
   - Arraste TODOS os arquivos desta pasta para a área de upload
   - Escreva uma mensagem como "Initial commit"
   - Clique em "Commit changes"

### 2. Ativar GitHub Pages

1. **Configure GitHub Pages:**
   - No seu repositório, vá em "Settings"
   - Role até a seção "Pages"
   - Em "Source", selecione "Deploy from a branch"
   - Em "Branch", selecione "main" e "/ (root)"
   - Clique em "Save"

2. **Aguarde o deploy:**
   - O GitHub levará alguns minutos para processar
   - Sua aplicação estará disponível em: `https://seu-usuario.github.io/lerunners-app`

### 3. Configurar Strava API

**IMPORTANTE:** Após o deploy, você precisa atualizar a configuração do Strava:

1. **Acesse [Strava Developers](https://developers.strava.com/)**
2. **Edite sua aplicação existente**
3. **Atualize os campos:**
   - **Website:** `https://seu-usuario.github.io/lerunners-app`
   - **Authorization Callback Domain:** `seu-usuario.github.io`

**Exemplo:**
- Se seu usuário GitHub é "joaosilva"
- Website: `https://joaosilva.github.io/lerunners-app`
- Callback Domain: `joaosilva.github.io`

## ✅ Credenciais Já Configuradas

As seguintes credenciais já estão configuradas na aplicação:

### Firebase:
- Projeto: lerunners-4725f
- Todas as configurações necessárias já estão no código

### Strava API:
- Client ID: 180023
- Client Secret: b9e9c18254fe229af3a7e95a995c0c94b22d41ff
- Todas as configurações necessárias já estão no código

## 📱 Como Usar

### Para Professores:
1. Acesse a aplicação
2. Clique em "Cadastrar"
3. Selecione "Professor"
4. Preencha seus dados e crie a conta
5. Adicione atletas e defina objetivos

### Para Atletas:
1. Acesse a aplicação
2. Clique em "Cadastrar"
3. Selecione "Atleta"
4. Preencha seus dados e crie a conta
5. Conecte sua conta Strava na aba "Strava"

## 🔧 Solução de Problemas

### Erro "Invalid redirect_uri" no Strava:
- Verifique se o "Authorization Callback Domain" está correto (apenas o domínio, sem https://)
- Aguarde alguns minutos após salvar (pode haver cache)

### Aplicação não carrega:
- Verifique se o GitHub Pages está ativo
- Aguarde alguns minutos após o primeiro deploy

### Erro de conexão Firebase:
- As credenciais já estão configuradas, não é necessário alterar nada

## 📞 Suporte

Se tiver problemas:
1. Verifique se seguiu todos os passos corretamente
2. Aguarde alguns minutos entre as configurações
3. Teste com uma conta Strava diferente
4. Verifique o Console do navegador (F12) para erros

---

**Pronto para usar!** Após seguir estes passos, sua aplicação LeRunners estará funcionando completamente.
