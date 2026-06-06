// Lógica Administrativa - Maria Clara Modas
document.addEventListener("DOMContentLoaded", () => {
    // Estado global administrativo
    let produtos = [];
    let configLoja = {};
    let banners = [];
    let editandoProdutoId = null;
    let imagensProdutoTemporarias = []; // Armazena as imagens do produto atual (como Base64 ou URLs)

    // Elementos de Autenticação
    const loginContainer = document.getElementById("login-container");
    const adminPanel = document.getElementById("admin-panel");
    const adminUserInfo = document.getElementById("admin-user-info");
    const txtUserEmail = document.getElementById("txt-user-email");
    const formLogin = document.getElementById("form-login");
    const btnLogout = document.getElementById("btn-logout");

    // Elementos de Produtos
    const formProduto = document.getElementById("form-cadastro-produto");
    const formTitulo = document.getElementById("form-produto-titulo");
    const prodIdInput = document.getElementById("prod-id");
    const prodCategoria = document.getElementById("prod-categoria");
    const prodNome = document.getElementById("prod-nome");
    const prodPreco = document.getElementById("prod-preco");
    const prodImagens = document.getElementById("prod-imagens");
    const prodDescricao = document.getElementById("prod-descricao");
    const prodAtivo = document.getElementById("prod-ativo");
    const btnCancelarEdicao = document.getElementById("btn-cancelar-edicao");
    const tabelaProdutosCorpo = document.getElementById("tabela-produtos-corpo");
    const filtroBusca = document.getElementById("filtro-busca-produtos");

    // Novos Elementos para Upload Híbrido de Fotos do Produto
    const btnOrigemArquivo = document.getElementById("btn-origem-arquivo");
    const btnOrigemUrl = document.getElementById("btn-origem-url");
    const containerUploadArquivo = document.getElementById("container-upload-arquivo");
    const containerUploadUrl = document.getElementById("container-upload-url");
    const inputFotosUpload = document.getElementById("prod-fotos-upload");
    const divPreviewFotos = document.getElementById("pre-visualizacao-fotos");

    // Elementos de Configuração
    const formConfig = document.getElementById("form-config-loja");
    const cfgFreteBase = document.getElementById("cfg-frete-base");
    const cfgValorKm = document.getElementById("cfg-valor-km");
    const cfgRaioMax = document.getElementById("cfg-raio-maximo");
    const cfgEndereco = document.getElementById("cfg-endereco");
    const cfgLat = document.getElementById("cfg-lat");
    const cfgLng = document.getElementById("cfg-lng");

    // Elementos de Banners
    const formBanners = document.getElementById("form-banners-carrossel");
    const bannersFormList = document.getElementById("banners-form-list");

    // Inicialização Administrativa
    async function init() {
        const user = await DbAPI.getLoggedUser();
        if (user) {
            exibirPainel(user.email);
        } else {
            loginContainer.classList.remove("hidden");
            adminPanel.classList.add("hidden");
            adminUserInfo.classList.add("hidden");
        }
    }

    // Processamento do Login
    formLogin.addEventListener("submit", async (e) => {
        e.preventDefault();
        const email = document.getElementById("login-email").value.trim();
        const senha = document.getElementById("login-senha").value;

        try {
            const user = await DbAPI.login(email, senha);
            exibirPainel(user.email);
            alert("Acesso concedido com sucesso!");
        } catch (error) {
            alert(error.message);
        }
    });

    // Logout
    btnLogout.addEventListener("click", async () => {
        if (confirm("Deseja realmente sair do painel administrativo?")) {
            await DbAPI.logout();
            window.location.reload();
        }
    });

    // Exibe o painel administrativo após login
    async function exibirPainel(email) {
        txtUserEmail.textContent = email;
        loginContainer.classList.add("hidden");
        adminPanel.classList.remove("hidden");
        adminUserInfo.classList.remove("hidden");

        // Carrega dados iniciais do painel
        await carregarConfiguracoes();
        await carregarBanners();
        await carregarProdutos();
    }

    // Controle de Abas Global
    window.switchTab = function(tabId) {
        // Altera estados dos botões
        const buttons = document.querySelectorAll(".tab-btn");
        buttons.forEach(btn => {
            if (btn.getAttribute("onclick").includes(tabId)) {
                btn.classList.add("active", "border-vinho", "text-vinho");
                btn.classList.remove("border-transparent", "text-gray-500");
            } else {
                btn.classList.remove("active", "border-vinho", "text-vinho");
                btn.classList.add("border-transparent", "text-gray-500");
            }
        });

        // Altera conteúdos das abas
        const tabs = document.querySelectorAll(".admin-tab-content");
        tabs.forEach(tab => {
            if (tab.id === tabId) {
                tab.classList.remove("hidden");
            } else {
                tab.classList.add("hidden");
            }
        });
    };

    // ----------------------------------------------------
    // ABA: PRODUTOS (CRUD)
    // ----------------------------------------------------
    async function carregarProdutos() {
        produtos = await DbAPI.getProdutos();
        renderTabelaProdutos();
    }

    function renderTabelaProdutos(filtroText = "") {
        tabelaProdutosCorpo.innerHTML = "";
        
        const termo = filtroText.toLowerCase().trim();
        const filtrados = produtos.filter(p => p.nome.toLowerCase().includes(termo));

        if (filtrados.length === 0) {
            tabelaProdutosCorpo.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center py-8 text-gray-400">Nenhum produto encontrado.</td>
                </tr>
            `;
            return;
        }

        filtrados.forEach(p => {
            const tr = document.createElement("tr");
            const mini = (p.imagens && p.imagens.length > 0) ? p.imagens[0] : "https://via.placeholder.com/50x50?text=Sem+Foto";
            const statusBadge = p.ativo !== false 
                ? `<span class="bg-green-100 text-green-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">Ativo</span>`
                : `<span class="bg-red-100 text-red-800 text-[10px] font-bold px-2.5 py-0.5 rounded-full">Inativo</span>`;

            tr.innerHTML = `
                <td class="px-4 py-3"><img src="${mini}" class="w-10 h-10 object-cover rounded-lg border"></td>
                <td class="px-4 py-3 font-bold text-gray-800">${p.nome}</td>
                <td class="px-4 py-3 capitalize text-gray-500">${p.categoria}</td>
                <td class="px-4 py-3 font-mono">R$ ${p.preco.toFixed(2).replace('.', ',')}</td>
                <td class="px-4 py-3">${statusBadge}</td>
                <td class="px-4 py-3 text-center">
                    <div class="flex justify-center gap-2">
                        <button onclick="window.appEditarProduto('${p.id}')" class="bg-dourado hover:bg-dourado-hover text-vinho px-2 py-1 rounded text-[10px] font-bold transition">
                            Editar
                        </button>
                        <button onclick="window.appExcluirProduto('${p.id}')" class="bg-red-600 hover:bg-red-700 text-white px-2 py-1 rounded text-[10px] font-bold transition">
                            Excluir
                        </button>
                    </div>
                </td>
            `;
            tabelaProdutosCorpo.appendChild(tr);
        });
    }

    // Busca rápida de produtos
    filtroBusca.addEventListener("input", (e) => {
        renderTabelaProdutos(e.target.value);
    });

    // ----------------------------------------------------
    // LÓGICA DE UPLOAD E COMPRESSÃO DE IMAGENS DO DISPOSITIVO
    // ----------------------------------------------------

    // Alternar para Enviar Fotos do Aparelho
    btnOrigemArquivo.addEventListener("click", () => {
        containerUploadArquivo.classList.remove("hidden");
        containerUploadUrl.classList.add("hidden");
        btnOrigemArquivo.className = "px-3 py-1 bg-vinho text-white rounded-lg text-[10px] font-bold select-none";
        btnOrigemUrl.className = "px-3 py-1 bg-gray-200 text-gray-700 rounded-lg text-[10px] font-bold select-none";
    });

    // Alternar para Link da Internet
    btnOrigemUrl.addEventListener("click", () => {
        containerUploadUrl.classList.remove("hidden");
        containerUploadArquivo.classList.add("hidden");
        btnOrigemUrl.className = "px-3 py-1 bg-vinho text-white rounded-lg text-[10px] font-bold select-none";
        btnOrigemArquivo.className = "px-3 py-1 bg-gray-200 text-gray-700 rounded-lg text-[10px] font-bold select-none";
    });

    // Trata seleção de fotos locais
    inputFotosUpload.addEventListener("change", async (e) => {
        const files = Array.from(e.target.files);
        if (files.length === 0) return;

        // Mostra um indicador rápido
        const originalText = formTitulo.textContent;
        formTitulo.textContent = "⌛ Compactando fotos...";

        for (const file of files) {
            try {
                const base64Comprimido = await comprimirImagem(file);
                imagensProdutoTemporarias.push(base64Comprimido);
            } catch (error) {
                console.error("Erro ao compactar imagem:", error);
            }
        }

        formTitulo.textContent = originalText;
        inputFotosUpload.value = ""; // limpa seletor
        renderPreviewImagens();
    });

    // Função de compactação via Canvas (aceita JPG, PNG, WEBP, GIF, BMP)
    // Converte para JPEG comprimido para economizar espaço no LocalStorage
    function comprimirImagem(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    const canvas = document.createElement("canvas");
                    const MAX_WIDTH = 800; // Resolução otimizada para web/mobile
                    const MAX_HEIGHT = 800;
                    let width = img.width;
                    let height = img.height;

                    // Redimensiona mantendo proporção
                    if (width > MAX_WIDTH) {
                        height = Math.round((height * MAX_WIDTH) / width);
                        width = MAX_WIDTH;
                    }
                    if (height > MAX_HEIGHT) {
                        width = Math.round((width * MAX_HEIGHT) / height);
                        height = MAX_HEIGHT;
                    }

                    canvas.width = width;
                    canvas.height = height;

                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, width, height);

                    // Converte para JPEG com qualidade de 70% para economizar espaço
                    const dataUrl = canvas.toDataURL("image/jpeg", 0.70);
                    resolve(dataUrl);
                };
                img.onerror = (err) => {
                    console.error("Erro ao carregar imagem:", err);
                    reject(err);
                };
            };
            reader.onerror = (err) => {
                console.error("Erro ao ler arquivo:", err);
                reject(err);
            };
        });
    }

    // Renderiza previews de fotos anexadas no formulário
    function renderPreviewImagens() {
        divPreviewFotos.innerHTML = "";
        
        imagensProdutoTemporarias.forEach((img, idx) => {
            const div = document.createElement("div");
            div.className = "relative group border rounded-lg overflow-hidden aspect-square bg-gray-50 shadow-sm";
            div.innerHTML = `
                <img src="${img}" class="w-full h-full object-cover">
                <button type="button" onclick="window.appRemoverFotoTemporaria(${idx})" class="absolute top-1 right-1 bg-red-600 hover:bg-red-700 text-white w-5 h-5 flex items-center justify-center rounded-full text-[10px] shadow transition">
                    <i class="fa-solid fa-times"></i>
                </button>
            `;
            divPreviewFotos.appendChild(div);
        });
    }

    window.appRemoverFotoTemporaria = function(idx) {
        imagensProdutoTemporarias.splice(idx, 1);
        renderPreviewImagens();
    };

    // Salvar Produto (Formulário)
    formProduto.addEventListener("submit", async (e) => {
        e.preventDefault();

        // Combina imagens de UPLOAD + URLs (ao invés de substituir)
        let imagensParaSalvar = [...imagensProdutoTemporarias];
        
        // Se houver URLs digitadas, ADICIONA às fotos já carregadas
        if (prodImagens.value.trim() !== "") {
            const rawImgs = prodImagens.value.split(",");
            const cleanImgs = rawImgs.map(url => url.trim()).filter(url => url !== "" && url.startsWith("http"));
            if (cleanImgs.length > 0) {
                imagensParaSalvar = [...imagensParaSalvar, ...cleanImgs];
            }
        }

        if (imagensParaSalvar.length === 0) {
            alert("Por favor, envie pelo menos uma foto ou adicione um link de imagem!");
            return;
        }

        const produtoData = {
            categoria: prodCategoria.value,
            nome: prodNome.value.trim(),
            preco: parseFloat(prodPreco.value),
            imagens: imagensParaSalvar,
            descricao: prodDescricao.value.trim(),
            ativo: prodAtivo.checked
        };

        if (editandoProdutoId) {
            produtoData.id = editandoProdutoId;
        }

        try {
            await DbAPI.saveProduto(produtoData);
            
            // Notifica outras abas em tempo real
            try {
                new BroadcastChannel('mc_modas_db').postMessage({ tipo: 'produtos' });
            } catch (e) {
                console.warn("BroadcastChannel não disponível:", e);
            }

            alert(editandoProdutoId ? "Produto editado com sucesso!" : "Produto cadastrado com sucesso!");
            cancelarEdicao();
            await carregarProdutos();
        } catch (error) {
            alert("Erro ao salvar produto: " + error.message);
        }
    });

    // Iniciar edição de produto
    window.appEditarProduto = function(id) {
        const prod = produtos.find(p => p.id === id);
        if (!prod) return;

        editandoProdutoId = id;
        prodIdInput.value = prod.id;
        prodCategoria.value = prod.categoria;
        prodNome.value = prod.nome;
        prodPreco.value = prod.preco;
        
        // Carrega imagens no array temporário e renderiza preview
        imagensProdutoTemporarias = prod.imagens ? [...prod.imagens] : [];
        renderPreviewImagens();
        
        // Também preenche a área de URLs caso ele decida alternar de aba
        prodImagens.value = prod.imagens ? prod.imagens.join(", ") : "";
        
        prodDescricao.value = prod.descricao || "";
        prodAtivo.checked = prod.ativo !== false;

        formTitulo.textContent = "Editar Produto";
        btnCancelarEdicao.classList.remove("hidden");
        
        // Rola até o formulário
        formProduto.scrollIntoView({ behavior: "smooth" });
    };

    btnCancelarEdicao.addEventListener("click", cancelarEdicao);

    function cancelarEdicao() {
        editandoProdutoId = null;
        formProduto.reset();
        prodIdInput.value = "";
        imagensProdutoTemporarias = [];
        renderPreviewImagens();
        formTitulo.textContent = "Adicionar Novo Produto";
        btnCancelarEdicao.classList.add("hidden");
    }

    // Excluir produto
    window.appExcluirProduto = async function(id) {
        if (confirm("Tem certeza que deseja excluir permanentemente este produto?")) {
            try {
                await DbAPI.deleteProduto(id);
                
                // Notifica outras abas em tempo real
                try {
                    new BroadcastChannel('mc_modas_db').postMessage({ tipo: 'produtos' });
                } catch (e) {
                    console.warn("BroadcastChannel não disponível:", e);
                }

                alert("Produto excluído!");
                await carregarProdutos();
            } catch (error) {
                alert("Erro ao excluir: " + error.message);
            }
        }
    };

    // ----------------------------------------------------
    // ABA: BANNERS (Até 6 Banners)
    // ----------------------------------------------------
    let bannersImagensTemp = {}; // Armazena imagens base64 temporárias dos banners

    async function carregarBanners() {
        banners = await DbAPI.getBanners();
        bannersImagensTemp = {};
        renderBannersConfig();
    }

    function renderBannersConfig() {
        bannersFormList.innerHTML = "";
        
        // Garante 6 banners na lista para edição
        const totalBanners = 6;
        for (let i = 0; i < totalBanners; i++) {
            const b = banners[i] || { urlImagem: "", titulo: "", subtitulo: "", link: "#" };
            
            const div = document.createElement("div");
            div.className = "p-4 bg-gray-50 border rounded-xl space-y-3 relative";
            div.innerHTML = `
                <div class="flex items-center justify-between border-b pb-2 mb-2">
                    <h5 class="text-xs font-bold text-vinho">Banner #${i + 1}</h5>
                    ${b.urlImagem ? `<span class="text-[9px] text-green-700 bg-green-50 px-2 py-0.5 rounded font-bold">Ativo</span>` : `<span class="text-[9px] text-gray-400 font-semibold">Vazio (Não exibe)</span>`}
                </div>
                <div>
                    <label class="block text-[10px] font-bold text-gray-500">Imagem do Banner (Enviar foto ou colar URL):</label>
                    <div class="flex gap-2 mt-1">
                        <input type="text" name="banner-url-${i}" value="${b.urlImagem}" placeholder="https://exemplo.com/banner.jpg ou envie um arquivo" class="flex-grow border border-gray-300 px-3 py-1.5 rounded-lg text-xs outline-none">
                        <label class="bg-vinho text-white px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer hover:bg-vinho-hover transition flex items-center gap-1 select-none whitespace-nowrap relative overflow-hidden">
                            <i class="fa-solid fa-upload"></i> Enviar
                            <input type="file" accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/*" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer" onchange="window.appBannerUpload(${i}, this)">
                        </label>
                    </div>
                    <div id="banner-preview-${i}" class="mt-2 ${b.urlImagem ? '' : 'hidden'}">
                        <img src="${b.urlImagem || ''}" class="h-20 rounded-lg border border-gray-200 object-cover" onerror="this.parentElement.classList.add('hidden')">
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-2">
                    <div>
                        <label class="block text-[10px] font-bold text-gray-500">Título Principal:</label>
                        <input type="text" name="banner-titulo-${i}" value="${b.titulo || ''}" placeholder="Ex: Coleção Outono" class="w-full border border-gray-300 px-3 py-1.5 rounded-lg text-xs outline-none">
                    </div>
                    <div>
                        <label class="block text-[10px] font-bold text-gray-500">Subtítulo:</label>
                        <input type="text" name="banner-sub-${i}" value="${b.subtitulo || ''}" placeholder="Ex: Roupas Femininas" class="w-full border border-gray-300 px-3 py-1.5 rounded-lg text-xs outline-none">
                    </div>
                </div>
                <div>
                    <label class="block text-[10px] font-bold text-gray-500">Link de Direcionamento (Ex: #roupas):</label>
                    <input type="text" name="banner-link-${i}" value="${b.link || '#'}" placeholder="#roupas" class="w-full border border-gray-300 px-3 py-1.5 rounded-lg text-xs outline-none">
                </div>
            `;
            bannersFormList.appendChild(div);
        }
    }

    // Upload de arquivo para banner individual
    window.appBannerUpload = async function(bannerIndex, inputElement) {
        const file = inputElement.files[0];
        if (!file) return;

        try {
            const base64 = await comprimirImagemBanner(file);
            bannersImagensTemp[bannerIndex] = base64;

            // Atualiza o campo de URL com indicador visual
            const urlInput = document.querySelector(`[name="banner-url-${bannerIndex}"]`);
            urlInput.value = base64.substring(0, 50) + "... [Foto Enviada]";
            urlInput.dataset.base64 = base64;

            // Mostra preview
            const previewDiv = document.getElementById(`banner-preview-${bannerIndex}`);
            previewDiv.classList.remove('hidden');
            previewDiv.innerHTML = `<img src="${base64}" class="h-20 rounded-lg border border-green-300 object-cover">`;
        } catch (err) {
            alert("Erro ao processar imagem do banner. Tente outro arquivo.");
            console.error(err);
        }

        inputElement.value = "";
    };

    // Compressão otimizada para banners (resolução maior que produtos)
    function comprimirImagemBanner(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = (event) => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    const canvas = document.createElement("canvas");
                    const MAX_WIDTH = 1600;
                    let width = img.width;
                    let height = img.height;

                    if (width > MAX_WIDTH) {
                        height = Math.round((height * MAX_WIDTH) / width);
                        width = MAX_WIDTH;
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, width, height);

                    const dataUrl = canvas.toDataURL("image/jpeg", 0.75);
                    resolve(dataUrl);
                };
                img.onerror = (err) => reject(err);
            };
            reader.onerror = (err) => reject(err);
        });
    }

    formBanners.addEventListener("submit", async (e) => {
        e.preventDefault();

        const novosBanners = [];
        const totalBanners = 6;

        for (let i = 0; i < totalBanners; i++) {
            const urlInput = document.querySelector(`[name="banner-url-${i}"]`);
            // Se tem imagem base64 temporária, usa ela. Senão usa o texto do input.
            let url = bannersImagensTemp[i] || urlInput.value.trim();

            // Se o campo contém "... [Foto Enviada]" mas não tem base64, ignora
            if (url.includes("[Foto Enviada]") && !bannersImagensTemp[i]) {
                url = "";
            }

            const titulo = document.querySelector(`[name="banner-titulo-${i}"]`).value.trim();
            const subtitulo = document.querySelector(`[name="banner-sub-${i}"]`).value.trim();
            const link = document.querySelector(`[name="banner-link-${i}"]`).value.trim();

            if (url) {
                novosBanners.push({
                    urlImagem: url,
                    titulo: titulo,
                    subtitulo: subtitulo,
                    link: link || "#"
                });
            }
        }

        try {
            await DbAPI.saveBanners(novosBanners);
            
            // Notifica outras abas em tempo real
            try {
                new BroadcastChannel('mc_modas_db').postMessage({ tipo: 'banners' });
            } catch (e) {
                console.warn("BroadcastChannel não disponível:", e);
            }

            alert("Banners atualizados com sucesso!");
            await carregarBanners();
        } catch (error) {
            alert("Erro ao salvar banners: " + error.message);
        }
    });

    // ----------------------------------------------------
    // ABA: CONFIGURAÇÕES DE FRETE E GPS
    // ----------------------------------------------------
    async function carregarConfiguracoes() {
        configLoja = await DbAPI.getConfig();
        
        cfgFreteBase.value = configLoja.freteBase || 5.00;
        cfgValorKm.value = configLoja.valorPorKm || 1.50;
        cfgRaioMax.value = configLoja.raioMaximo || 30;
        cfgEndereco.value = configLoja.enderecoLoja || "Rua Geraldino Machado, 618 - Santos Reis, Montes Claros - MG";
        cfgLat.value = configLoja.latLoja || -16.7180479;
        cfgLng.value = configLoja.lngLoja || -43.8617835;
    }

    formConfig.addEventListener("submit", async (e) => {
        e.preventDefault();

        const configSalvar = {
            freteBase: parseFloat(cfgFreteBase.value),
            valorPorKm: parseFloat(cfgValorKm.value),
            raioMaximo: parseInt(cfgRaioMax.value),
            enderecoLoja: cfgEndereco.value.trim(),
            latLoja: parseFloat(cfgLat.value),
            lngLoja: parseFloat(cfgLng.value)
        };

        try {
            await DbAPI.saveConfig(configSalvar);
            
            // Notifica outras abas em tempo real
            try {
                new BroadcastChannel('mc_modas_db').postMessage({ tipo: 'config' });
            } catch (e) {
                console.warn("BroadcastChannel não disponível:", e);
            }

            alert("Configurações atualizadas!");
            await carregarConfiguracoes();
        } catch (error) {
            alert("Erro ao salvar configurações: " + error.message);
        }
    });

    // Iniciar Painel
    init();
});
