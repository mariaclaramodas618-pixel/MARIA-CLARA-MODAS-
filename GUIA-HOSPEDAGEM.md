# GUIA DE HOSPEDAGEM - Maria Clara Modas

Siga este guia com calma. Quando terminar as duas etapas, cole os resultados aqui no chat.

---

## ETAPA 1 - Criar projeto Firebase (tempo estimado: 5 a 10 minutos)

Abra uma nova aba no navegador e acesse: https://console.firebase.google.com/

Faca login com sua conta Google.

### Passo 1.1 - Criar o projeto
1. Clique no botao **"Adicionar projeto"** (ou "Add project")
2. No campo de nome, digite: `maria-clara-modas`
3. Clique em **"Continuar"**
4. **DESATIVE** a opcao de Google Analytics (pode deixar desligado, nao precisamos)
5. Clique em **"Criar projeto"**
6. Aguarde alguns segundos ate aparecer "Seu novo projeto esta pronto"
7. Clique em **"Continuar"**

### Passo 1.2 - Ativar o banco de dados Firestore
1. No menu esquerdo, procure **"Compilacao"** (ou "Build") e clique nele
2. Clique em **"Firestore Database"**
3. Clique no botao **"Criar banco de dados"**
4. Na janela que abrir:
   - Escolha a localizacao: selecione **`southamerica-east1`** (Sao Paulo, Brasil)
   - Clique em **"Proximo"** ou **"Avancar"**
5. Escolha a opcao **"Iniciar no modo de teste"** (test mode)
6. Clique em **"Criar"** ou **"Ativar"**
7. Aguarde o banco ser criado (pode levar 1-2 minutos)

### Passo 1.3 - Configurar as regras de seguranca
1. No Firestore, clique na aba **"Regras"** (Rules) no topo
2. **APAGUE** todo o conteudo que estiver la
3. **COLE** exatamente este codigo:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /produtos/{document} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /banners/{document} {
      allow read: if true;
      allow write: if request.auth != null;
    }
    match /configuracoes/{document} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

4. Clique no botao **"Publicar"** (Publish)
5. Deve aparecer uma mensagem de sucesso

### Passo 1.4 - Ativar autenticacao por email/senha
1. Ainda no menu esquerdo, em "Compilacao", clique em **"Authentication"**
2. Clique em **"Comecar"** (Get started)
3. Na aba **"Sign-in method"** (Metodo de login), clique em **"E-mail/senha"** (Email/Password)
4. **ATIVE** a opcao (deve ficar azul/verde)
5. Clique em **"Salvar"** (Save)

### Passo 1.5 - Criar o usuario administrador
1. Ainda em Authentication, clique na aba **"Users"** (Usuarios)
2. Clique em **"Adicionar usuario"** (Add user)
3. Preencha:
   - **Email**: `admin@mariaclara.com` (ou o seu email real, se preferir)
   - **Senha**: crie uma senha FORTE (com letras, numeros e simbolos) - **ANOTE ESSA SENHA!**
4. Clique em **"Adicionar usuario"**

### Passo 1.6 - Pegar as chaves de configuracao (firebaseConfig)
1. No canto superior esquerdo, clique no **icone de engrenagem** (ao lado de "Visao geral do projeto")
2. Clique em **"Configuracoes do projeto"** (Project settings)
3. Role a pagina ate o final, na secao **"Seus aplicativos"** (Your apps)
4. Clique no icone **`</>`** (Web - o que tem os simbolos menor-que e maior-que)
5. Vai aparecer uma janela pedindo um apelido. Digite: `site-loja`
6. **NAO marque** a opcao de Firebase Hosting (nao precisamos)
7. Clique em **"Registrar aplicativo"** (Register app)
8. Vai aparecer um codigo JavaScript com um objeto parecido com este:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyX...",
  authDomain: "maria-clara-modas.firebaseapp.com",
  projectId: "maria-clara-modas",
  storageBucket: "maria-clara-modas.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abc123def456"
};
```

9. **COPIE** esse bloco inteiro (do `{` ate o `}`) - pode clicar no botao de copiar que aparece
10. **COLE aqui no chat para mim** quando eu pedir

---

## ETAPA 2 - Criar credencial do GitHub (tempo estimado: 2 a 3 minutos)

Esta credencial serve para conseguirmos enviar o codigo do seu computador para o GitHub.

### Passo 2.1 - Acessar configuracoes de tokens
1. Abra uma nova aba em: https://github.com/settings/tokens
2. Faca login se necessario

### Passo 2.2 - Gerar novo token
1. Clique em **"Generate new token"** (Gerar novo token)
2. Selecione **"Generate new token (classic)"** (a opcao classica, nao a fine-grained)
3. Pode ser que peca sua senha do GitHub de novo

### Passo 2.3 - Configurar o token
Na pagina que abrir, preencha assim:

1. **Note** (Nota) - e so um rotulo: `maria-clara-deploy`
2. **Expiration** (Expiracao): selecione **`No expiration`** (Sem expiracao) - e mais pratico
3. **Select scopes** (Escopos): procure a secao `repo` e marque a caixinha dela inteira
   - Ela ja vem com sub-opcoes (repo:status, repo_deployment, etc) - deixe todas marcadas
   - A opcao `workflow` NAO precisa marcar

4. Role ate o final e clique em **"Generate token"** (Gerar token)

### Passo 2.4 - Copiar o token
1. Vai aparecer uma pagina mostrando uma senha longa comecando com `ghp_`
2. **COPIE ESSA SENHA INTEIRA** - ela so aparece UMA vez!
3. Se voce fechar essa pagina sem copiar, tera que gerar outro
4. **COLE aqui no chat para mim** quando eu pedir

DICA: se nao conseguir copiar, pode me dizer e eu te ajudo a encontrar o token de novo.

---

## DEPOIS QUE VOCE TERMINAR AS ETAPAS 1 E 2

Volte aqui no chat e me envie DUAS coisas:

1. O **bloco firebaseConfig** (copiado no passo 1.6)
2. O **token do GitHub** que comeca com `ghp_` (copiado no passo 2.4)

Assim que eu receber essas duas coisas, eu faco todo o resto sozinho:
- Configuro o Firebase no projeto
- Salvo a credencial do GitHub
- Envio o codigo para o repositorio
- Faco o deploy na Vercel
- Te entrego o link do site no ar

---

## RESUMO RAPIDO

| Etapa | O que fazer | Tempo |
|-------|-------------|-------|
| 1 | Criar projeto Firebase e pegar chaves | 5-10 min |
| 2 | Criar token do GitHub | 2-3 min |
| 3 | Eu faco o deploy (voce so espera) | 3-5 min |

**Total: cerca de 15-20 minutos** e seu site estara no ar com link proprio, banco de dados na nuvem e HTTPS automatico.

---

## EM CASO DE DUVIDA

Se travar em qualquer passo:
- Pode me mandar um print do que esta vendo
- Ou me descrever o que apareceu na tela
- Eu te ajudo a resolver na hora

Nao feche nenhuma pagina antes de copiar o que precisa! Quando terminar, e so voltar aqui.
