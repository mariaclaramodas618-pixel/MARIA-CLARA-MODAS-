// Lógica do Cliente - Maria Clara Modas
document.addEventListener("DOMContentLoaded", () => {
    // Estado global da aplicação
    let produtosLoja = [];
    let carrinho = JSON.parse(localStorage.getItem("mc_carrinho")) || [];
    let lojaConfig = {};
    let bannersLoja = [];
    let activeBannerIndex = 0;
    let bannerInterval = null;

    // Elementos da interface
    const menuBtn = document.getElementById("btn-menu-mobile");
    const menuMobile = document.getElementById("menu-mobile");
    const mobileLinks = document.querySelectorAll(".MobileLink");
    const abrirCarrinhoBtn = document.getElementById("btn-abrir-carrinho");
    const fecharCarrinhoBtn = document.getElementById("btn-fechar-carrinho");
    const carrinhoSidebar = document.getElementById("carrinho-sidebar");
    const itensContainer = document.getElementById("carrinho-itens-container");
    const subtotalText = document.getElementById("carrinho-subtotal");
    const totalText = document.getElementById("carrinho-total");
    const contadorCarrinho = document.getElementById("carrinho-contador");
    const tipoEntregaRadios = document.getElementsByName("tipo-entrega");
    const blocoFrete = document.getElementById("bloco-calculo-frete");
    const inputEndereco = document.getElementById("input-endereco-cliente");
    const btnCalcularFrete = document.getElementById("btn-calcular-frete-gps");
    const resultadoFrete = document.getElementById("resultado-frete");
    const distanciaText = document.getElementById("frete-distancia");
    const valorFreteText = document.getElementById("frete-valor");
    const btnFinalizarPedido = document.getElementById("btn-finalizar-pedido");

    // Modal de produto
    const modalProduto = document.getElementById("modal-produto");
    const fecharModalProdutoBtn = document.getElementById("btn-fechar-modal-produto");
    const modalNome = document.getElementById("product-modal-nome");
    const modalPreco = document.getElementById("product-modal-preco");
    const modalCat = document.getElementById("product-modal-cat");
    const modalDesc = document.getElementById("product-modal-desc");
    const modalAddBtn = document.getElementById("btn-modal-add-carrinho");
    const modalImagesContainer = document.getElementById("product-modal-images");
    const modalThumbsContainer = document.getElementById("product-modal-thumbs");
    const btnImgPrev = document.getElementById("modal-img-prev");
    const btnImgNext = document.getElementById("modal-img-next");
    
    let modalCurrentImageIndex = 0;
    let modalImagesList = [];
    let selectedModalProduct = null;
    let freteCalculado = 0;

    // Inicialização do Aplicativo
    async function init() {
        await carregarConfiguracoes();
        await carregarBanners();
        await carregarProdutos();
        inicializarMapa();
        atualizarContadorCarrinho();
        configurarEventListeners();
    }

    // Carregar Banners
    async function carregarBanners() {
        try {
            bannersLoja = await DbAPI.getBanners();
            renderBanners();
        } catch (e) {
            console.error("Erro ao carregar banners:", e);
        }
    }

    // Carregar Configurações do Frete/Loja
    async function carregarConfiguracoes() {
        try {
            lojaConfig = await DbAPI.getConfig();
        } catch (e) {
            console.error("Erro ao carregar configurações:", e);
        }
    }

    // Carregar Produtos
    async function carregarProdutos() {
        try {
            produtosLoja = await DbAPI.getProdutos();
            renderProdutos();
        } catch (e) {
            console.error("Erro ao carregar produtos:", e);
        }
    }

    // Inicializa o Mapa Leaflet com as coordenadas da loja
    function inicializarMapa() {
        const lat = lojaConfig.latLoja || -16.7180479;
        const lng = lojaConfig.lngLoja || -43.8617835;
        
        try {
            const mapa = L.map('loja-mapa', {
                center: [lat, lng],
                zoom: 16,
                zoomControl: false
            });

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
                attribution: '© OpenStreetMap'
            }).addTo(mapa);

            // Marcador personalizado
            const marker = L.marker([lat, lng]).addTo(mapa);
            marker.bindPopup(`<b>Maria Clara Modas</b><br>${lojaConfig.enderecoLoja || 'Rua Geraldino Machado, 618'}`).openPopup();
        } catch (error) {
            console.error("Erro ao renderizar mapa Leaflet:", error);
            document.getElementById('loja-mapa').innerHTML = `<div class="flex items-center justify-center h-full bg-gray-100 text-xs text-gray-500">Erro ao carregar o mapa interativo.</div>`;
        }
    }

    // Renderizar Banners
    function renderBanners() {
        const track = document.getElementById("banner-track");
        const indicators = document.getElementById("banner-indicators");
        track.innerHTML = "";
        indicators.innerHTML = "";

        if (bannersLoja.length === 0) return;

        bannersLoja.forEach((banner, index) => {
            // Slide
            const slide = document.createElement("div");
            slide.className = "banner-slide";
            slide.style.backgroundImage = `url('${banner.urlImagem}')`;
            slide.innerHTML = `
                <div class="banner-overlay"></div>
                <div class="absolute inset-0 flex items-center justify-center px-4">
                    <div class="text-center text-white max-w-2xl">
                        ${banner.titulo ? `<h2 class="text-3xl md:text-5xl font-bold font-elegante text-gold-gradient">${banner.titulo}</h2>` : ''}
                        ${banner.subtitulo ? `<p class="text-sm md:text-lg mt-2 text-gray-200">${banner.subtitulo}</p>` : ''}
                        ${banner.link ? `<a href="${banner.link}" class="inline-block btn-gold px-6 py-2 rounded-full text-xs uppercase tracking-wider mt-5">Confira Já</a>` : ''}
                    </div>
                </div>
            `;
            track.appendChild(slide);

            // Indicador
            const ind = document.createElement("button");
            ind.className = `w-3 h-3 rounded-full border border-dourado transition-all ${index === 0 ? 'bg-dourado w-6' : 'bg-transparent'}`;
            ind.addEventListener("click", () => showSlide(index));
            indicators.appendChild(ind);
        });

        startBannerAutoPlay();
    }

    function showSlide(index) {
        const track = document.getElementById("banner-track");
        const indicators = document.getElementById("banner-indicators").children;
        activeBannerIndex = (index + bannersLoja.length) % bannersLoja.length;
        
        track.style.transform = `translateX(-${activeBannerIndex * 100}%)`;
        
        // Atualiza indicadores
        Array.from(indicators).forEach((ind, idx) => {
            if (idx === activeBannerIndex) {
                ind.classList.add("bg-dourado", "w-6");
                ind.classList.remove("bg-transparent");
            } else {
                ind.classList.remove("bg-dourado", "w-6");
                ind.classList.add("bg-transparent");
            }
        });
    }

    function startBannerAutoPlay() {
        if (bannerInterval) clearInterval(bannerInterval);
        bannerInterval = setInterval(() => {
            showSlide(activeBannerIndex + 1);
        }, 5000);
    }

    // Renderizar Produtos nas respectivas seções
    function renderProdutos() {
        const categorias = ["roupas", "acessorios", "calcados", "brinquedos", "utilidades"];
        
        // Limpa seções
        categorias.forEach(cat => {
            const container = document.getElementById(`produtos-${cat}`);
            if (container) container.innerHTML = "";
        });

        const ativos = produtosLoja.filter(p => p.ativo !== false);

        if (ativos.length === 0) {
            categorias.forEach(cat => {
                const container = document.getElementById(`produtos-${cat}`);
                if (container) {
                    container.innerHTML = `<p class="col-span-full text-center text-xs text-gray-400 py-6">Nenhum produto cadastrado nesta categoria.</p>`;
                }
            });
            return;
        }

        ativos.forEach(p => {
            const container = document.getElementById(`produtos-${p.categoria}`);
            if (!container) return;

            const card = document.createElement("div");
            card.className = "glass-card rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between";
            
            // Primeira imagem
            const principalImg = (p.imagens && p.imagens.length > 0) ? p.imagens[0] : "https://via.placeholder.com/300x300?text=Sem+Foto";
            
            card.innerHTML = `
                <div class="relative cursor-pointer group overflow-hidden" onclick="window.appOpenDetalhes('${p.id}')">
                    <img src="${principalImg}" alt="${p.nome}" class="w-full aspect-square object-cover transition-transform duration-500 group-hover:scale-105">
                    <div class="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <span class="bg-white/90 text-vinho px-4 py-2 rounded-full text-xs font-bold shadow-md"><i class="fa-solid fa-eye"></i> Detalhes</span>
                    </div>
                </div>
                <div class="p-4 flex-grow flex flex-col justify-between">
                    <div>
                        <h4 class="font-bold text-gray-800 text-sm line-clamp-2">${p.nome}</h4>
                    </div>
                    <div class="mt-3 flex items-center justify-between">
                        <span class="text-base font-bold text-vinho font-mono">R$ ${p.preco.toFixed(2).replace('.', ',')}</span>
                        <button onclick="window.appAdicionarAoCarrinho('${p.id}')" class="bg-vinho hover:bg-vinho-hover text-white p-2 rounded-xl text-xs transition duration-200" title="Adicionar à Sacola">
                            <i class="fa-solid fa-cart-plus"></i>
                        </button>
                    </div>
                </div>
            `;
            container.appendChild(card);
        });

        // Caso alguma categoria fique vazia
        categorias.forEach(cat => {
            const container = document.getElementById(`produtos-${cat}`);
            if (container && container.children.length === 0) {
                container.innerHTML = `<p class="col-span-full text-center text-xs text-gray-400 py-6">Nenhum produto cadastrado nesta categoria.</p>`;
            }
        });
    }

    // Exibir modal de detalhes do produto
    window.appOpenDetalhes = function(productId) {
        const prod = produtosLoja.find(p => p.id === productId);
        if (!prod) return;

        selectedModalProduct = prod;
        modalNome.textContent = prod.nome;
        modalPreco.textContent = `R$ ${prod.preco.toFixed(2).replace('.', ',')}`;
        modalCat.textContent = prod.categoria;
        modalDesc.textContent = prod.descricao || "Este produto traz a essência de qualidade que você procura na Maria Clara Modas.";

        // Configurar imagens do carrossel
        modalImagesList = prod.imagens && prod.imagens.length > 0 ? prod.imagens : ["https://via.placeholder.com/300x300?text=Sem+Foto"];
        modalCurrentImageIndex = 0;
        
        renderModalCarousel();

        modalProduto.classList.remove("hidden");
    };

    function renderModalCarousel() {
        modalImagesContainer.innerHTML = "";
        modalThumbsContainer.innerHTML = "";

        modalImagesList.forEach(img => {
            const slide = document.createElement("img");
            slide.src = img;
            slide.className = "product-image-slide";
            modalImagesContainer.appendChild(slide);
        });

        // Cria as miniaturas
        if (modalImagesList.length > 1) {
            btnImgPrev.style.display = "flex";
            btnImgNext.style.display = "flex";

            modalImagesList.forEach((img, idx) => {
                const thumb = document.createElement("img");
                thumb.src = img;
                thumb.className = `w-12 h-12 object-cover rounded-md cursor-pointer border-2 transition ${idx === 0 ? 'border-dourado shadow-sm' : 'border-transparent opacity-60'}`;
                thumb.addEventListener("click", () => setModalSlide(idx));
                modalThumbsContainer.appendChild(thumb);
            });
        } else {
            btnImgPrev.style.display = "none";
            btnImgNext.style.display = "none";
        }

        setModalSlide(0);
    }

    function setModalSlide(idx) {
        modalCurrentImageIndex = (idx + modalImagesList.length) % modalImagesList.length;
        modalImagesContainer.style.transform = `translateX(-${modalCurrentImageIndex * 100}%)`;

        // Atualiza miniaturas
        const thumbs = modalThumbsContainer.children;
        Array.from(thumbs).forEach((thumb, index) => {
            if (index === modalCurrentImageIndex) {
                thumb.classList.add("border-dourado");
                thumb.classList.remove("border-transparent", "opacity-60");
            } else {
                thumb.classList.remove("border-dourado");
                thumb.classList.add("border-transparent", "opacity-60");
            }
        });
    }

    // Adicionar ao Carrinho de Compras
    window.appAdicionarAoCarrinho = function(productId, forceOpen = false) {
        const prod = produtosLoja.find(p => p.id === productId);
        if (!prod) return;

        const existente = carrinho.find(item => item.id === productId);
        if (existente) {
            existente.quantidade += 1;
        } else {
            carrinho.push({
                id: prod.id,
                nome: prod.nome,
                preco: prod.preco,
                imagem: (prod.imagens && prod.imagens.length > 0) ? prod.imagens[0] : "https://via.placeholder.com/300x300?text=Sem+Foto",
                quantidade: 1
            });
        }

        salvarCarrinho();
        atualizarContadorCarrinho();
        renderCarrinho();
        
        if (modalProduto) {
            modalProduto.classList.add("hidden");
        }

        // Mostra notificação rápida ou abre o carrinho lateral
        abrirCarrinho();
    };

    function salvarCarrinho() {
        localStorage.setItem("mc_carrinho", JSON.stringify(carrinho));
    }

    function atualizarContadorCarrinho() {
        const totalItens = carrinho.reduce((sum, item) => sum + item.quantidade, 0);
        contadorCarrinho.textContent = totalItens;
    }

    function renderCarrinho() {
        itensContainer.innerHTML = "";
        
        if (carrinho.length === 0) {
            itensContainer.innerHTML = `
                <div class="text-center text-gray-500 py-12">
                    <i class="fa-solid fa-bag-shopping text-4xl text-gray-300 mb-3 block"></i>
                    Seu carrinho está vazio!
                </div>
            `;
            subtotalText.textContent = "R$ 0,00";
            totalText.textContent = "R$ 0,00";
            return;
        }

        let subtotal = 0;

        carrinho.forEach(item => {
            subtotal += item.preco * item.quantidade;
            const row = document.createElement("div");
            row.className = "flex items-center justify-between border-b pb-3 gap-3 animate-fade-in";
            row.innerHTML = `
                <img src="${item.imagem}" alt="${item.nome}" class="w-12 h-12 object-cover rounded-lg border">
                <div class="flex-grow">
                    <h5 class="text-xs font-bold text-gray-800 line-clamp-1">${item.nome}</h5>
                    <span class="text-xs text-gray-500 font-mono">R$ ${item.preco.toFixed(2).replace('.', ',')}</span>
                </div>
                <div class="flex items-center border rounded-lg overflow-hidden bg-gray-50">
                    <button onclick="window.appAlterarQtd('${item.id}', -1)" class="px-2 py-1 hover:bg-gray-200 text-xs text-gray-600"><i class="fa-solid fa-minus"></i></button>
                    <span class="px-2 text-xs font-bold font-mono">${item.quantidade}</span>
                    <button onclick="window.appAlterarQtd('${item.id}', 1)" class="px-2 py-1 hover:bg-gray-200 text-xs text-gray-600"><i class="fa-solid fa-plus"></i></button>
                </div>
                <button onclick="window.appRemoverItemCarrinho('${item.id}')" class="text-red-500 hover:text-red-700 text-sm px-1">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            `;
            itensContainer.appendChild(row);
        });

        subtotalText.textContent = `R$ ${subtotal.toFixed(2).replace('.', ',')}`;
        
        // Verifica tipo de entrega
        const entregaSelecionada = Array.from(tipoEntregaRadios).find(r => r.checked).value;
        let total = subtotal;

        if (entregaSelecionada === "entrega") {
            total += freteCalculado;
        } else {
            freteCalculado = 0;
            resultadoFrete.classList.add("hidden");
        }

        totalText.textContent = `R$ ${total.toFixed(2).replace('.', ',')}`;
    }

    window.appAlterarQtd = function(productId, delta) {
        const item = carrinho.find(i => i.id === productId);
        if (!item) return;

        item.quantidade += delta;
        if (item.quantidade <= 0) {
            window.appRemoverItemCarrinho(productId);
        } else {
            salvarCarrinho();
            atualizarContadorCarrinho();
            renderCarrinho();
        }
    };

    window.appRemoverItemCarrinho = function(productId) {
        carrinho = carrinho.filter(i => i.id !== productId);
        salvarCarrinho();
        atualizarContadorCarrinho();
        renderCarrinho();
    };

    function abrirCarrinho() {
        carrinhoSidebar.classList.remove("hidden");
        setTimeout(() => {
            carrinhoSidebar.firstElementChild.style.transform = "translateX(0)";
        }, 10);
        renderCarrinho();
    }

    function fecharCarrinho() {
        carrinhoSidebar.firstElementChild.style.transform = "translateX(100%)";
        setTimeout(() => {
            carrinhoSidebar.classList.add("hidden");
        }, 300);
    }

    // Cálculo do Frete via GPS / Distância (Haversine)
    async function calcularFreteGps() {
        btnCalcularFrete.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Obtendo localização...`;
        btnCalcularFrete.disabled = true;

        if (!navigator.geolocation) {
            btnCalcularFrete.innerHTML = `<i class="fa-solid fa-triangle-exclamation"></i> GPS não suportado`;
            btnCalcularFrete.disabled = false;
            // Tenta fallback com o endereço digitado
            await calcularFretePeloEndereco();
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const latCliente = position.coords.latitude;
                const lngCliente = position.coords.longitude;
                processarCalculoDistancia(latCliente, lngCliente);
            },
            async (error) => {
                console.warn("Geolocalização do navegador falhou. Tentando cálculo alternativo por endereço.", error);
                await calcularFretePeloEndereco();
            },
            { enableHighAccuracy: true, timeout: 8000 }
        );
    }

    // Fallback: Busca endereço via OpenStreetMap Nominatim API ou ViaCEP
    async function calcularFretePeloEndereco() {
        let enderecoText = inputEndereco.value.trim();
        if (!enderecoText) {
            btnCalcularFrete.innerHTML = `<i class="fa-solid fa-location-crosshairs"></i> Calcular Frete via GPS`;
            btnCalcularFrete.disabled = false;
            alert("Por favor, digite seu CEP ou endereço para calcular o frete.");
            return;
        }

        btnCalcularFrete.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Buscando...`;

        // Verifica se a entrada é um CEP (formato 12345678 ou 12345-678)
        const cepLimpo = enderecoText.replace(/\D/g, "");
        if (cepLimpo.length === 8) {
            try {
                btnCalcularFrete.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Consultando CEP...`;
                const responseCep = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
                const dataCep = await responseCep.json();

                if (dataCep && !dataCep.erro) {
                    // Monta o endereço retornado pelo ViaCEP
                    enderecoText = `${dataCep.logradouro}, ${dataCep.bairro}, ${dataCep.localidade} - ${dataCep.uf}`;
                    // Atualiza o input para o cliente ver o endereço preenchido
                    inputEndereco.value = `${enderecoText} (CEP: ${dataCep.cep})`;
                } else {
                    console.warn("CEP não encontrado. Tentando geocodificação direta.");
                }
            } catch (err) {
                console.error("Erro na busca do CEP via API:", err);
            }
        }

        try {
            // Chamada ao Nominatim do OpenStreetMap
            const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(enderecoText + ', Montes Claros MG')}`;
            const response = await fetch(url, {
                headers: { 'User-Agent': 'MariaClaraModas/1.0' }
            });
            const data = await response.json();

            if (data && data.length > 0) {
                const lat = parseFloat(data[0].lat);
                const lon = parseFloat(data[0].lon);
                processarCalculoDistancia(lat, lon);
            } else {
                aplicarFretePadrao("Localização não encontrada com precisão no mapa. Aplicando frete fixo de R$ 10,00.");
            }
        } catch (e) {
            console.error("Erro na geocodificação do endereço:", e);
            aplicarFretePadrao("Conexão falhou. Aplicando taxa fixa de frete.");
        }
    }

    function processarCalculoDistancia(latC, lngC) {
        const latLoja = lojaConfig.latLoja || -16.7180479;
        const lngLoja = lojaConfig.lngLoja || -43.8617835;

        // Fórmula de Haversine para calcular distância linear em Km
        const R = 6371; // Raio da Terra em km
        const dLat = deg2rad(latC - latLoja);
        const dLon = deg2rad(lngC - lngLoja);
        const a = 
            Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(deg2rad(latLoja)) * Math.cos(deg2rad(latC)) * 
            Math.sin(dLon/2) * Math.sin(dLon/2); 
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)); 
        const distancia = R * c; // Distância em km

        // Verifica o raio máximo de entrega
        const raioMax = lojaConfig.raioMaximo || 30;
        if (distancia > raioMax) {
            alert(`Sua localização está a ${distancia.toFixed(1)}km, o que ultrapassa nosso raio de entrega de ${raioMax}km. Favor escolher retirada na loja ou entrar em contato.`);
            freteCalculado = 0;
            btnCalcularFrete.innerHTML = `<i class="fa-solid fa-location-crosshairs"></i> Calcular Frete via GPS`;
            btnCalcularFrete.disabled = false;
            return;
        }

        // Calcula frete baseado nas configs
        const base = lojaConfig.freteBase || 5.00;
        const porKm = lojaConfig.valorPorKm || 1.50;
        freteCalculado = base + (distancia * porKm);

        distanciaText.textContent = `${distancia.toFixed(1)} km`;
        valorFreteText.textContent = `R$ ${freteCalculado.toFixed(2).replace('.', ',')}`;
        resultadoFrete.classList.remove("hidden");

        btnCalcularFrete.innerHTML = `<i class="fa-solid fa-check"></i> Frete Calculado`;
        btnCalcularFrete.disabled = false;

        renderCarrinho();
    }

    function aplicarFretePadrao(mensagem) {
        alert(mensagem);
        // Aplica frete padrão de R$ 10,00 como fallback
        freteCalculado = 10.00;
        distanciaText.textContent = "Não estimada (Endereço manual)";
        valorFreteText.textContent = `R$ ${freteCalculado.toFixed(2).replace('.', ',')}`;
        resultadoFrete.classList.remove("hidden");

        btnCalcularFrete.innerHTML = `<i class="fa-solid fa-check"></i> Frete Fixo Aplicado`;
        btnCalcularFrete.disabled = false;

        renderCarrinho();
    }

    function deg2rad(deg) {
        return deg * (Math.PI/180);
    }

    // Finalizar Pedido e Enviar no WhatsApp
    function finalizarPedido() {
        if (carrinho.length === 0) {
            alert("Sua sacola está vazia!");
            return;
        }

        const entregaSelecionada = Array.from(tipoEntregaRadios).find(r => r.checked).value;
        const endereco = inputEndereco.value.trim();

        if (entregaSelecionada === "entrega" && freteCalculado === 0) {
            alert("Favor calcular o frete antes de finalizar!");
            return;
        }

        // Formatação elegante da mensagem
        let mensagem = `*🛍️ NOVO PEDIDO - MARIA CLARA MODAS*\n`;
        mensagem += `-------------------------------------------\n\n`;
        
        let subtotal = 0;
        carrinho.forEach(item => {
            mensagem += `• *${item.quantidade}x* ${item.nome} - _R$ ${item.preco.toFixed(2).replace('.', ',')}_\n`;
            subtotal += item.preco * item.quantidade;
        });

        mensagem += `\n-------------------------------------------\n`;
        mensagem += `*Subtotal:* R$ ${subtotal.toFixed(2).replace('.', ',')}\n`;
        
        if (entregaSelecionada === "entrega") {
            mensagem += `*Frete:* R$ ${freteCalculado.toFixed(2).replace('.', ',')}\n`;
            mensagem += `*Total Geral:* R$ ${(subtotal + freteCalculado).toFixed(2).replace('.', ',')}\n\n`;
            mensagem += `*Modo de Envio:* Entrega por GPS 🚚\n`;
            mensagem += `*Endereço:* ${endereco ? endereco : 'Não informado. Por favor confirmar.'}\n`;
        } else {
            mensagem += `*Total Geral:* R$ ${subtotal.toFixed(2).replace('.', ',')}\n\n`;
            mensagem += `*Modo de Envio:* Retirada na Loja Física 🏪\n`;
        }
        mensagem += `\n_Aguardando confirmação de pagamento e prazo de entrega._`;

        // URL para WhatsApp
        const whatsNumber = "5538991487067"; // Número padrão da loja
        const url = `https://wa.me/${whatsNumber}?text=${encodeURIComponent(mensagem)}`;
        
        // Limpa sacola e fecha carrinho
        carrinho = [];
        salvarCarrinho();
        atualizarContadorCarrinho();
        fecharCarrinho();

        // Abre em nova aba
        window.open(url, "_blank");
    }

    // Configurar Event Listeners gerais
    function configurarEventListeners() {
        // Menu Mobile
        menuBtn.addEventListener("click", () => {
            menuMobile.classList.toggle("hidden");
        });
        
        mobileLinks.forEach(link => {
            link.addEventListener("click", () => {
                menuMobile.classList.add("hidden");
            });
        });

        // Carrinho
        abrirCarrinhoBtn.addEventListener("click", abrirCarrinho);
        fecharCarrinhoBtn.addEventListener("click", fecharCarrinho);

        // Botão Continuar Comprando
        const btnContinuarComprando = document.getElementById("btn-continuar-comprando");
        if (btnContinuarComprando) {
            btnContinuarComprando.addEventListener("click", fecharCarrinho);
        }

        // Seletor de entrega
        tipoEntregaRadios.forEach(radio => {
            radio.addEventListener("change", (e) => {
                if (e.target.value === "entrega") {
                    blocoFrete.classList.remove("hidden");
                } else {
                    blocoFrete.classList.add("hidden");
                }
                renderCarrinho();
            });
        });

        // Clique para fechar a sidebar ao clicar fora dela
        carrinhoSidebar.addEventListener("click", (e) => {
            if (e.target === carrinhoSidebar) fecharCarrinho();
        });

        // Cálculo de frete
        btnCalcularFrete.addEventListener("click", calcularFreteGps);

        // Finalizar
        btnFinalizarPedido.addEventListener("click", finalizarPedido);

        // Fechar modal de produto
        fecharModalProdutoBtn.addEventListener("click", () => {
            modalProduto.classList.add("hidden");
        });
        modalProduto.addEventListener("click", (e) => {
            if (e.target === modalProduto) modalProduto.classList.add("hidden");
        });

        // Navegação de fotos no modal
        btnImgPrev.addEventListener("click", () => setModalSlide(modalCurrentImageIndex - 1));
        btnImgNext.addEventListener("click", () => setModalSlide(modalCurrentImageIndex + 1));

        // Adicionar ao carrinho a partir do modal
        modalAddBtn.addEventListener("click", () => {
            if (selectedModalProduct) {
                window.appAdicionarAoCarrinho(selectedModalProduct.id, true);
            }
        });

        // Banners - Prev & Next
        document.getElementById("banner-prev").addEventListener("click", () => {
            showSlide(activeBannerIndex - 1);
            startBannerAutoPlay();
        });
        document.getElementById("banner-next").addEventListener("click", () => {
            showSlide(activeBannerIndex + 1);
            startBannerAutoPlay();
        });
    }

    // Ouvinte de atualizações em tempo real das outras abas (Painel Administrativo)
    try {
        const canal = new BroadcastChannel('mc_modas_db');
        canal.onmessage = async (evento) => {
            console.log("🔔 Atualização em tempo real recebida do Painel:", evento.data);
            if (evento.data.tipo === 'produtos') {
                await carregarProdutos();
            } else if (evento.data.tipo === 'banners') {
                await carregarBanners();
            } else if (evento.data.tipo === 'config') {
                await carregarConfiguracoes();
                renderCarrinho();
            }
        };
    } catch (e) {
        console.warn("BroadcastChannel não suportado neste ambiente local:", e);
    }

    // Inicialização da Loja
    init();
});
