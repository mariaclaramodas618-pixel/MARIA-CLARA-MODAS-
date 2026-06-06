// Configuração do Firebase e Banco de Dados com Fallback para LocalStorage
// Substitua as credenciais abaixo pelas do seu projeto do Firebase Console.
const firebaseConfig = {
    apiKey: "AIzaSyCSzInd0sWwrBePkdf13D9cP8mWRd_ihV4",
    authDomain: "maria-clara-modas.firebaseapp.com",
    projectId: "maria-clara-modas",
    storageBucket: "maria-clara-modas.firebasestorage.app",
    messagingSenderId: "441020401316",
    appId: "1:441020401316:web:4d3a30810904372d7ec831"
};

// Verifica se o Firebase foi configurado pelo usuário (se não está com os valores padrão)
const isFirebaseConfigured = () => {
    return firebaseConfig.apiKey && 
           firebaseConfig.apiKey !== "SUA_API_KEY_AQUI" && 
           firebaseConfig.projectId !== "SEU_PROJECT_ID_AQUI";
};

let db = null;
let auth = null;
let useFirebase = false;

// Tenta inicializar o Firebase
if (isFirebaseConfigured()) {
    try {
        firebase.initializeApp(firebaseConfig);
        db = firebase.firestore();
        auth = firebase.auth();
        useFirebase = true;
        console.log("🔥 Banco de dados em nuvem Firebase conectado com sucesso!");
    } catch (error) {
        console.error("⚠️ Erro ao inicializar o Firebase. Usando armazenamento LocalStorage como fallback.", error);
    }
} else {
    console.log("💻 Firebase não configurado. Utilizando LocalStorage local para salvar os dados.");
}

// ----------------------------------------------------
// API DE ACESSO AOS DADOS (Transparente para o App)
// ----------------------------------------------------

// Inicializa dados padrão se o LocalStorage estiver vazio
const PRODUTOS_PADRAO = [
    {
        id: "p1",
        nome: "Vestido Elegante Vinho",
        preco: 189.90,
        categoria: "roupas",
        imagens: ["https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=600"],
        ativo: true,
        dataCriacao: new Date().toISOString()
    },
    {
        id: "p2",
        nome: "Bolsa Couro Detalhe Dourado",
        preco: 120.00,
        categoria: "acessorios",
        imagens: ["https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=600"],
        ativo: true,
        dataCriacao: new Date().toISOString()
    },
    {
        id: "p3",
        nome: "Sandália de Salto Fino",
        preco: 159.90,
        categoria: "calcados",
        imagens: ["https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600"],
        ativo: true,
        dataCriacao: new Date().toISOString()
    },
    {
        id: "p4",
        nome: "Urso de Pelúcia Gigante",
        preco: 99.90,
        categoria: "brinquedos",
        imagens: ["https://images.unsplash.com/photo-1559251606-c623743a6d76?w=600"],
        ativo: true,
        dataCriacao: new Date().toISOString()
    },
    {
        id: "p5",
        nome: "Jogo de Pratos Cerâmica (6 pçs)",
        preco: 149.90,
        categoria: "utilidades",
        imagens: ["https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=600"],
        ativo: true,
        dataCriacao: new Date().toISOString()
    }
];

const BANNERS_PADRAO = [
    {
        id: "b1",
        urlImagem: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600",
        titulo: "Maria Clara Modas",
        subtitulo: "Nossa Fachada na Rua Geraldino Machado, 618 - Santos Reis",
        link: "#loja-mapa"
    },
    {
        id: "b2",
        urlImagem: "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1600",
        titulo: "Moda & Estilo",
        subtitulo: "Coleções completas de Roupas Femininas, Masculinas e Infantis",
        link: "#roupas"
    },
    {
        id: "b3",
        urlImagem: "https://images.unsplash.com/photo-1513885045260-6b15d6604b7c?w=1600",
        titulo: "Acessórios Exclusivos",
        subtitulo: "Bolsas, óculos e bijuterias para realçar sua beleza",
        link: "#acessorios"
    },
    {
        id: "b4",
        urlImagem: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=1600",
        titulo: "Calçados Incríveis",
        subtitulo: "Estilos confortáveis para todas as ocasiões",
        link: "#calcados"
    },
    {
        id: "b5",
        urlImagem: "https://images.unsplash.com/photo-1559251606-c623743a6d76?w=1600",
        titulo: "Brinquedos e Diversão",
        subtitulo: "Ursinhos, jogos e pelúcias para a alegria da criançada",
        link: "#brinquedos"
    },
    {
        id: "b6",
        urlImagem: "https://images.unsplash.com/photo-1610701596007-11502861dcfa?w=1600",
        titulo: "Utilidades para o Lar",
        subtitulo: "Peças decorativas e práticas para sua casa",
        link: "#utilidades"
    }
];

const CONFIG_PADRAO = {
    freteBase: 5.00,
    valorPorKm: 1.50,
    raioMaximo: 30, // km máximo de entrega
    latLoja: -16.7180479, // Coordenadas aproximadas da Rua Geraldino Machado, Montes Claros - MG
    lngLoja: -43.8617835,
    enderecoLoja: "Rua Geraldino Machado, 618 - Santos Reis, Montes Claros - MG"
};

// Funções de Banco de Dados
const DbAPI = {
    // ---- PRODUTOS ----
    async getProdutos() {
        if (useFirebase) {
            const snapshot = await db.collection("produtos").get();
            const list = [];
            snapshot.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
            return list;
        } else {
            let local = localStorage.getItem("mc_produtos");
            if (!local) {
                localStorage.setItem("mc_produtos", JSON.stringify(PRODUTOS_PADRAO));
                return PRODUTOS_PADRAO;
            }
            return JSON.parse(local);
        }
    },

    async saveProduto(produto) {
        if (useFirebase) {
            if (produto.id) {
                const id = produto.id;
                const clone = { ...produto };
                delete clone.id;
                await db.collection("produtos").doc(id).set(clone, { merge: true });
                return produto;
            } else {
                const ref = await db.collection("produtos").add({
                    ...produto,
                    dataCriacao: new Date().toISOString()
                });
                return { id: ref.id, ...produto };
            }
        } else {
            let list = await this.getProdutos();
            if (produto.id) {
                list = list.map(p => p.id === produto.id ? produto : p);
            } else {
                produto.id = "p_" + Date.now();
                produto.dataCriacao = new Date().toISOString();
                list.push(produto);
            }
            localStorage.setItem("mc_produtos", JSON.stringify(list));
            return produto;
        }
    },

    async deleteProduto(id) {
        if (useFirebase) {
            await db.collection("produtos").doc(id).delete();
        } else {
            let list = await this.getProdutos();
            list = list.filter(p => p.id !== id);
            localStorage.setItem("mc_produtos", JSON.stringify(list));
        }
        return true;
    },

    // ---- BANNERS ----
    async getBanners() {
        if (useFirebase) {
            const snapshot = await db.collection("banners").orderBy("ordem", "asc").get();
            const list = [];
            snapshot.forEach(doc => list.push({ id: doc.id, ...doc.data() }));
            if (list.length === 0) return BANNERS_PADRAO;
            return list;
        } else {
            let local = localStorage.getItem("mc_banners");
            if (!local) {
                localStorage.setItem("mc_banners", JSON.stringify(BANNERS_PADRAO));
                return BANNERS_PADRAO;
            }
            return JSON.parse(local);
        }
    },

    async saveBanners(bannersList) {
        if (useFirebase) {
            // Remove antigos e salva novos para manter simplicidade
            const batch = db.batch();
            const snapshot = await db.collection("banners").get();
            snapshot.forEach(doc => batch.delete(doc.ref));
            
            bannersList.forEach((b, i) => {
                const ref = db.collection("banners").doc();
                batch.set(ref, {
                    urlImagem: b.urlImagem,
                    titulo: b.titulo || "",
                    subtitulo: b.subtitulo || "",
                    link: b.link || "#",
                    ordem: i
                });
            });
            await batch.commit();
        } else {
            localStorage.setItem("mc_banners", JSON.stringify(bannersList));
        }
        return true;
    },

    // ---- CONFIGURAÇÕES ----
    async getConfig() {
        if (useFirebase) {
            const doc = await db.collection("configuracoes").doc("geral").get();
            if (doc.exists) {
                return doc.data();
            }
            // Inicializa as padrão no Firebase na primeira vez
            await db.collection("configuracoes").doc("geral").set(CONFIG_PADRAO);
            return CONFIG_PADRAO;
        } else {
            let local = localStorage.getItem("mc_config");
            if (!local) {
                localStorage.setItem("mc_config", JSON.stringify(CONFIG_PADRAO));
                return CONFIG_PADRAO;
            }
            return JSON.parse(local);
        }
    },

    async saveConfig(config) {
        if (useFirebase) {
            await db.collection("configuracoes").doc("geral").set(config, { merge: true });
        } else {
            localStorage.setItem("mc_config", JSON.stringify(config));
        }
        return true;
    },

    // ---- LOGIN ADMINISTRATIVO ----
    async login(email, senha) {
        if (useFirebase) {
            try {
                const userCredential = await auth.signInWithEmailAndPassword(email, senha);
                return userCredential.user;
            } catch (error) {
                throw new Error("Usuário ou senha inválidos no Firebase: " + error.message);
            }
        } else {
            // Autenticação local simples como fallback
            if (email === "admin@mariaclara.com" && senha === "maria123") {
                const mockUser = { email: email, token: "local-token-123" };
                localStorage.setItem("mc_admin_user", JSON.stringify(mockUser));
                return mockUser;
            }
            throw new Error("Senha administrativa incorreta!");
        }
    },

    async logout() {
        if (useFirebase) {
            await auth.signOut();
        } else {
            localStorage.removeItem("mc_admin_user");
        }
        return true;
    },

    async getLoggedUser() {
        if (useFirebase) {
            return auth.currentUser;
        } else {
            const local = localStorage.getItem("mc_admin_user");
            return local ? JSON.parse(local) : null;
        }
    }
};
