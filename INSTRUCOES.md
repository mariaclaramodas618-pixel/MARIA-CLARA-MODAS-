# Guia de Configuração e Hospedagem - Maria Clara Modas 🚀

Este documento fornece as instruções completas para hospedar o site da **Maria Clara Modas** gratuitamente, configurar o banco de dados na nuvem e deixá-lo 100% profissional.

---

## 💻 1. Funcionamento do Banco de Dados (Dual-Mode)

O projeto foi projetado com um sistema de **Dual-Mode** inteligente:
*   **Modo Local (LocalStorage):** O site funciona imediatamente ao abrir o arquivo `index.html` ou `admin.html` em seu navegador. Os produtos, banners e configurações de frete salvos no Painel Administrativo ficam gravados na memória local do navegador.
*   **Modo Nuvem (Firebase):** Quando você preencher as chaves no arquivo `js/firebase-config.js`, o site passará automaticamente a salvar as informações na nuvem do Google (Firebase) em tempo real, permitindo que você altere produtos de qualquer dispositivo e os clientes vejam as mudanças instantaneamente.

---

## 🛠️ 2. Como Configurar o Banco de Dados Gratuito (Firebase)

Para ativar o banco de dados definitivo na nuvem de forma gratuita:

1.  Acesse o [Firebase Console](https://console.firebase.google.com/) e faça login com uma conta Google.
2.  Clique em **"Adicionar projeto"** e dê o nome de `Maria Clara Modas`.
3.  Desative o Google Analytics para este projeto (não é necessário) e clique em **"Criar projeto"**.
4.  No menu esquerdo, vá em **Compilação ➔ Firestore Database** e clique em **"Criar banco de dados"**.
5.  Selecione a localização dos servidores (recomendado: `southamerica-east1` em São Paulo, ou `us-central1`) e avance.
6.  Escolha iniciar em **"Modo de teste"** (isso permite leitura/escrita rápida) e clique em **"Criar"**.
7.  Na aba **Regras** do seu Firestore, cole a seguinte regra de segurança para proteger seus produtos (só você altera, qualquer um lê) e clique em **Publicar**:
    ```javascript
    rules_version = '2';
    service cloud.firestore {
      match /databases/{database}/documents {
        // Permite que qualquer cliente leia produtos, banners e configurações
        match /produtos/{document} {
          allow read: if true;
          allow write: if request.auth != null; // Só admin logado pode alterar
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
8.  No menu esquerdo, vá em **Compilação ➔ Authentication**, clique em **"Começar"** e ative o método de login por **"E-mail/senha"**.
9.  Na aba **Users** (Usuários), adicione o seu e-mail administrativo (ex: `admin@mariaclara.com`) e defina uma senha forte. Essa será a sua credencial de acesso ao painel `admin.html`.
10. Volte para a página inicial do console do Firebase, clique no ícone de engrenagem (Configurações do Projeto) ➔ **Geral**.
11. Rola até o final e clique no ícone de código `</>` (Web) para registrar seu aplicativo. Dê um apelido (ex: `site-loja`).
12. O Firebase gerará um código contendo um objeto `firebaseConfig`. Copie as credenciais e substitua-as dentro do arquivo `js/firebase-config.js`:
    ```javascript
    const firebaseConfig = {
        apiKey: "SUA_API_KEY_AQUI",
        authDomain: "SEU_AUTH_DOMAIN_AQUI",
        projectId: "SEU_PROJECT_ID_AQUI",
        storageBucket: "SEU_STORAGE_BUCKET_AQUI",
        messagingSenderId: "SEU_MESSAGING_SENDER_ID_AQUI",
        appId: "SEU_APP_ID_AQUI"
    };
    ```

---

## 🌐 3. Onde Hospedar o Site Gratuitamente (Com Domínio Grátis)

### Opção Recomendada: Vercel (Excelente e Muito Rápida)

1.  Acesse o site da [Vercel](https://vercel.com/) e crie uma conta gratuita usando seu e-mail ou conta do GitHub.
2.  Instale o aplicativo da Vercel ou simplesmente crie um novo projeto importando os arquivos.
3.  **Método Prático sem Código (Arrastar e Soltar):**
    *   Acesse: [Vercel Deploy Dashboard](https://vercel.com/import/play) ou faça login na plataforma.
    *   Crie um repositório no seu GitHub com a pasta do projeto `maria-clara-modas` e conecte à Vercel.
    *   *Ou simplesmente instale a ferramenta Vercel CLI no terminal para subir em 1 clique.*
4.  Assim que o deploy terminar, você receberá um link gratuito como: `https://maria-clara-modas.vercel.app` (você pode customizar esse subdomínio gratuitamente nas configurações do projeto na Vercel).

### Opção Alternativa: Netlify (Arrastar e Soltar Direto)

1.  Acesse o [Netlify](https://www.netlify.com/) e crie uma conta grátis.
2.  Vá em **"Sites"** e role a tela até ver uma caixa pontilhada escrito: *"Want to deploy a new site without connecting to Git? Drag and drop your site folder here"*.
3.  Arrastar a pasta física `maria-clara-modas` (que contém o `index.html`, `admin.html`, as pastas `js` e `assets`) e solte dentro dessa caixa.
4.  O site estará no ar em menos de 10 segundos!
5.  Vá em *Site Configuration* ➔ *Change Site Name* para mudar o link para algo amigável como `mariaclaramodas.netlify.app`.

---

## 🌟 4. Colocando um Domínio Próprio (.com.br) no Futuro

Se você desejar registrar um domínio profissional como `www.mariaclaramodas.com.br` no futuro:
1.  Compre o domínio no site [Registro.br](https://registro.br/) (custa cerca de R$ 40,00 por ano).
2.  Nas configurações do seu projeto na **Vercel** ou **Netlify**, vá na aba **"Domains"** (Domínios) e adicione o seu domínio adquirido.
3.  O painel da hospedagem indicará os endereços de **DNS (ou CNAME/A)** que você deve configurar dentro do painel do Registro.br.
4.  Após alterar o DNS no Registro.br, o site passará a responder pelo seu domínio profissional com certificado SSL (cadeado de segurança) automático e gratuito gerado pela hospedagem.

---

## 🔒 5. Dicas de Segurança e Boas Práticas
*   **Fotos dos Produtos (Upload do Dispositivo):** O Painel Administrativo agora permite que você selecione fotos diretamente do celular ou PC. Ele converte a foto em texto seguro (Base64) e compacta a imagem automaticamente para cerca de 40KB a 70KB usando Canvas antes de salvar, garantindo carregamento rápido nos aparelhos dos clientes e respeitando os limites de memória do navegador.
*   **GPS e HTTPS:** O cálculo de geolocalização nativo do navegador (GPS) exige que o site utilize conexão segura (`https://`). Ao hospedar na Vercel ou Netlify, seu site já ganha esse protocolo seguro automaticamente, permitindo o correto funcionamento do GPS dos smartphones dos clientes.
