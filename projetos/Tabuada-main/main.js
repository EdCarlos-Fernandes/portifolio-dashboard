// Elementos do DOM
const inputNumero = document.getElementById('numero');
const inputInicio = document.getElementById('inicio');
const inputFim = document.getElementById('fim');
const btnGerar = document.getElementById('gerar-tabuada');
const btnLimpar = document.getElementById('limpar-tabuada');
const btnLimparHistorico = document.getElementById('limpar-historico');
const btnAbrirHistorico = document.getElementById('abrir-historico');
const resultado = document.getElementById('resultado');
const historicoLista = document.getElementById('historico-lista');
const modalHistorico = document.getElementById('modal-historico');
const btnFecharModal = document.getElementById('fechar-modal');
const btnVoltarHistorico = document.getElementById('voltar-historico');
const viewHistorico = document.getElementById('view-historico');
const viewTabuada = document.getElementById('view-tabuada');
const tabuadaHistorico = document.getElementById('tabuada-historico');
const modalTitulo = document.getElementById('modal-titulo');
const modalFooter = document.getElementById('modal-footer');
const toggleTheme = document.getElementById('toggle-theme');
const themeOptions = document.querySelectorAll('.theme-option');
const html = document.documentElement;

// Estado da aplicação
let historico = [];
try {
    const historicoSalvo = localStorage.getItem('tabuadaHistorico');
    if (historicoSalvo) {
        historico = JSON.parse(historicoSalvo) || [];
    }
} catch (error) {
    console.error('Erro ao carregar histórico do localStorage:', error);
    historico = [];
    // Limpar dados corrompidos
    localStorage.removeItem('tabuadaHistorico');
}

// Referências globais para intervalos
let intervaloGerar = null;
let intervaloLimpar = null;

// Inicialização
function init() {
    initTheme();
    carregarHistorico();
    setupEventListeners();
}

// Gerenciamento de tema
function initTheme() {
    const savedTheme = localStorage.getItem('theme') || 'light';
    html.setAttribute('data-theme', savedTheme);
    updateThemeSelector(savedTheme);
}

function setTheme(theme) {
    html.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    updateThemeSelector(theme);
}

function updateThemeSelector(theme) {
    themeOptions.forEach(option => {
        if (option.dataset.theme === theme) {
            option.classList.add('active');
        } else {
            option.classList.remove('active');
        }
    });
}

// Event listeners para tema
themeOptions.forEach(option => {
    option.addEventListener('click', (e) => {
        e.stopPropagation();
        const theme = option.dataset.theme;
        setTheme(theme);
    });
});

// Event Listeners
function setupEventListeners() {
    btnGerar.addEventListener('click', gerarTabuada);
    btnLimpar.addEventListener('click', limparTabuada);
    btnAbrirHistorico.addEventListener('click', abrirModalHistorico);
    btnFecharModal.addEventListener('click', fecharModalHistorico);
    btnVoltarHistorico.addEventListener('click', voltarAoHistorico);
    btnLimparHistorico.addEventListener('click', limparHistorico);
    
    // Fechar modal ao clicar fora
    modalHistorico.addEventListener('click', (e) => {
        if (e.target === modalHistorico) {
            fecharModalHistorico();
        }
    });
    
    // Fechar modal com ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalHistorico.classList.contains('active')) {
            if (viewTabuada.classList.contains('active')) {
                voltarAoHistorico();
            } else {
                fecharModalHistorico();
            }
        }
    });
    
    // Enter para gerar
    inputNumero.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            gerarTabuada();
        }
    });
    
    inputInicio.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            gerarTabuada();
        }
    });
    
    inputFim.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            gerarTabuada();
        }
    });
    
    // Validação em tempo real
    inputInicio.addEventListener('input', validarRange);
    inputFim.addEventListener('input', validarRange);
}

function validarRange() {
    const inicio = parseInt(inputInicio.value, 10);
    const fim = parseInt(inputFim.value, 10);
    
    // Só validar se ambos forem números válidos
    if (!isNaN(inicio) && !isNaN(fim) && inicio > fim) {
        inputFim.value = inicio;
    }
}

// Gerar tabuada
function gerarTabuada() {
    const numero = parseInt(inputNumero.value, 10);
    const inicio = parseInt(inputInicio.value, 10) || 1;
    const fim = parseInt(inputFim.value, 10) || 10;
    
    // Validações
    if (isNaN(numero) || numero < 1 || numero > Number.MAX_SAFE_INTEGER) {
        mostrarErro('Digite um número válido maior que zero');
        inputNumero.focus();
        return;
    }
    
    if (isNaN(inicio) || inicio < 1 || inicio > Number.MAX_SAFE_INTEGER) {
        mostrarErro('O valor inicial deve ser um número válido maior que zero');
        inputInicio.focus();
        return;
    }
    
    if (isNaN(fim) || fim < 1 || fim > Number.MAX_SAFE_INTEGER) {
        mostrarErro('O valor final deve ser um número válido maior que zero');
        inputFim.focus();
        return;
    }
    
    if (inicio > fim) {
        mostrarErro('O valor inicial não pode ser maior que o final');
        inputFim.focus();
        return;
    }
    
    if (fim - inicio >= 50) {
        mostrarErro('O intervalo máximo é de 50 números');
        return;
    }
    
    // Limpar resultado anterior
    resultado.innerHTML = '';
    
    // Criar container da tabuada
    const tabuadaDiv = document.createElement('div');
    tabuadaDiv.className = 'tabuada';
    
    // Limpar intervalo anterior se existir
    if (intervaloGerar) {
        clearInterval(intervaloGerar);
        intervaloGerar = null;
    }
    
    // Array para armazenar as linhas da tabuada
    const linhasTabuada = [];
    
    // Gerar linhas da tabuada com animação
    let contador = inicio;
    intervaloGerar = setInterval(() => {
        if (contador <= fim) {
            const linha = criarLinhaTabuada(numero, contador);
            linha.style.opacity = '0';
            linha.style.transform = 'translateY(10px)';
            tabuadaDiv.appendChild(linha);
            
            // Salvar dados da linha
            linhasTabuada.push({
                multiplicador: contador,
                resultado: numero * contador
            });
            
            // Animar entrada
            setTimeout(() => {
                linha.style.transition = 'all 0.3s ease';
                linha.style.opacity = '1';
                linha.style.transform = 'translateY(0)';
            }, 10);
            
            contador++;
        } else {
            clearInterval(intervaloGerar);
            intervaloGerar = null;
            resultado.appendChild(tabuadaDiv);
            
            // Adicionar ao histórico com os dados completos
            adicionarAoHistorico(numero, inicio, fim, linhasTabuada);
            
            // Scroll suave para o resultado
            setTimeout(() => {
                resultado.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            }, 300);
        }
    }, 50);
}

function criarLinhaTabuada(numero, multiplicador) {
    const linha = document.createElement('div');
    linha.className = 'res';
    linha.textContent = `${numero} × ${multiplicador} = ${numero * multiplicador}`;
    
    linha.addEventListener('click', () => {
        copiarParaClipboard(`${numero} × ${multiplicador} = ${numero * multiplicador}`);
        linha.style.background = 'var(--accent)';
        linha.style.color = 'white';
        setTimeout(() => {
            linha.style.background = '';
            linha.style.color = '';
        }, 300);
    });
    
    return linha;
}

function copiarParaClipboard(texto) {
    navigator.clipboard.writeText(texto).then(() => {
        // Feedback visual já está no click da linha
    }).catch(() => {
        console.log('Erro ao copiar');
    });
}

// Limpar tabuada
function limparTabuada() {
    const linhas = resultado.querySelectorAll('.res');
    
    if (linhas.length === 0) {
        return;
    }
    
    // Limpar intervalos anteriores se existirem
    if (intervaloGerar) {
        clearInterval(intervaloGerar);
        intervaloGerar = null;
    }
    if (intervaloLimpar) {
        clearInterval(intervaloLimpar);
        intervaloLimpar = null;
    }
    
    let index = linhas.length - 1;
    intervaloLimpar = setInterval(() => {
        if (index >= 0) {
            const linhaAtual = linhas[index]; // Capturar referência do elemento atual
            linhaAtual.style.transition = 'all 0.25s ease';
            linhaAtual.style.opacity = '0';
            linhaAtual.style.transform = 'translateY(-10px) scale(0.9)';
            
            linhaAtual.addEventListener('transitionend', function handler() {
                if (linhaAtual && linhaAtual.parentNode) {
                    linhaAtual.parentNode.removeChild(linhaAtual);
                }
                linhaAtual.removeEventListener('transitionend', handler);
            }, { once: true });
            
            index--;
        } else {
            clearInterval(intervaloLimpar);
            intervaloLimpar = null;
            setTimeout(() => {
                resultado.innerHTML = '';
                inputNumero.value = '';
                inputNumero.focus();
            }, 300);
        }
    }, 40);
}

// Histórico
function adicionarAoHistorico(numero, inicio, fim, linhasTabuada) {
    const item = {
        numero,
        inicio,
        fim,
        linhas: linhasTabuada, // Salvar as linhas completas
        data: new Date().toISOString()
    };
    
    // Adicionar no início
    historico.unshift(item);
    
    // Limitar a 20 itens
    if (historico.length > 20) {
        historico = historico.slice(0, 20);
    }
    
    // Salvar no localStorage com tratamento de erro
    try {
        localStorage.setItem('tabuadaHistorico', JSON.stringify(historico));
    } catch (error) {
        console.error('Erro ao salvar histórico no localStorage:', error);
        // Continuar mesmo se não conseguir salvar
    }
    
    // Atualizar UI
    carregarHistorico();
}

function carregarHistorico() {
    historicoLista.innerHTML = '';
    
    if (historico.length === 0) {
        const vazio = document.createElement('div');
        vazio.className = 'historico-vazio';
        vazio.textContent = 'Nenhuma tabuada gerada ainda';
        historicoLista.appendChild(vazio);
        return;
    }
    
    historico.forEach((item, index) => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'historico-item';
        itemDiv.style.animationDelay = `${index * 0.05}s`;
        
        const range = item.inicio === item.fim 
            ? item.inicio 
            : `${item.inicio} a ${item.fim}`;
        
        let dataFormatada = 'Data inválida';
        try {
            const data = new Date(item.data);
            if (!isNaN(data.getTime())) {
                dataFormatada = data.toLocaleString('pt-BR', {
                    day: '2-digit',
                    month: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit'
                });
            }
        } catch (error) {
            console.error('Erro ao formatar data:', error);
        }
        
        itemDiv.innerHTML = `
            <div>
                <span class="historico-numero">Tabuada do ${item.numero}</span>
                <span class="historico-range">${range} • ${dataFormatada}</span>
            </div>
            <button class="btn-aplicar" data-numero="${item.numero}" data-inicio="${item.inicio}" data-fim="${item.fim}">
                Aplicar
            </button>
        `;
        
        // Clique no item para visualizar a tabuada
        itemDiv.addEventListener('click', (e) => {
            if (!e.target.classList.contains('btn-aplicar')) {
                visualizarTabuadaDoHistorico(item);
            }
        });
        
        // Botão aplicar para regenerar
        const btnAplicar = itemDiv.querySelector('.btn-aplicar');
        btnAplicar.addEventListener('click', (e) => {
            e.stopPropagation();
            aplicarDoHistorico(item.numero, item.inicio, item.fim);
        });
        
        historicoLista.appendChild(itemDiv);
    });
}

function visualizarTabuadaDoHistorico(item) {
    // Limpar tabuada anterior
    tabuadaHistorico.innerHTML = '';
    
    // Atualizar título do modal
    const range = item.inicio === item.fim 
        ? item.inicio 
        : `${item.inicio} a ${item.fim}`;
    modalTitulo.textContent = `Tabuada do ${item.numero} (${range})`;
    
    // Esconder footer quando visualizando tabuada
    modalFooter.style.display = 'none';
    
    // Trocar view
    viewHistorico.classList.remove('active');
    viewTabuada.classList.add('active');
    
    // Recriar as linhas da tabuada salva
    if (item.linhas && item.linhas.length > 0) {
        item.linhas.forEach((linhaData, index) => {
            const linha = criarLinhaTabuada(item.numero, linhaData.multiplicador);
            linha.style.opacity = '0';
            linha.style.transform = 'translateY(10px)';
            tabuadaHistorico.appendChild(linha);
            
            // Animar entrada com delay
            setTimeout(() => {
                linha.style.transition = 'all 0.3s ease';
                linha.style.opacity = '1';
                linha.style.transform = 'translateY(0)';
            }, index * 30);
        });
    } else {
        // Fallback: se não tiver linhas salvas (histórico antigo), regenerar sem animação
        for (let i = item.inicio; i <= item.fim; i++) {
            const linha = criarLinhaTabuada(item.numero, i);
            tabuadaHistorico.appendChild(linha);
        }
    }
}

function voltarAoHistorico() {
    // Restaurar título
    modalTitulo.textContent = 'Histórico de Tabuadas';
    
    // Mostrar footer novamente
    modalFooter.style.display = 'flex';
    
    // Trocar view
    viewTabuada.classList.remove('active');
    viewHistorico.classList.add('active');
    
    // Limpar tabuada
    tabuadaHistorico.innerHTML = '';
}

function aplicarDoHistorico(numero, inicio, fim) {
    inputNumero.value = numero;
    inputInicio.value = inicio;
    inputFim.value = fim;
    fecharModalHistorico();
    setTimeout(() => {
        gerarTabuada();
    }, 300);
}

function abrirModalHistorico() {
    carregarHistorico();
    voltarAoHistorico(); // Garantir que está na view de histórico
    modalHistorico.classList.add('active');
    document.body.style.overflow = 'hidden';
}

function fecharModalHistorico() {
    modalHistorico.classList.remove('active');
    document.body.style.overflow = '';
    voltarAoHistorico(); // Resetar para view de histórico ao fechar
}

function limparHistorico() {
    if (historico.length === 0) return;
    
    if (confirm('Deseja realmente limpar todo o histórico?')) {
        historico = [];
        try {
            localStorage.setItem('tabuadaHistorico', JSON.stringify(historico));
        } catch (error) {
            console.error('Erro ao limpar histórico no localStorage:', error);
        }
        carregarHistorico();
    }
}

// Mensagens de erro
function mostrarErro(mensagem) {
    const erroDiv = document.createElement('div');
    erroDiv.className = 'erro-mensagem';
    erroDiv.style.cssText = `
        background: var(--danger);
        color: white;
        padding: 12px 16px;
        border-radius: 8px;
        margin-bottom: 16px;
        font-size: 0.9rem;
        animation: slideUp 0.3s ease-out;
    `;
    erroDiv.textContent = mensagem;
    
    resultado.innerHTML = '';
    resultado.appendChild(erroDiv);
    
    setTimeout(() => {
        erroDiv.style.transition = 'all 0.3s ease';
        erroDiv.style.opacity = '0';
        erroDiv.style.transform = 'translateY(-10px)';
        setTimeout(() => {
            if (erroDiv.parentNode) {
                erroDiv.parentNode.removeChild(erroDiv);
            }
        }, 300);
    }, 3000);
}

// Inicializar quando o DOM estiver pronto
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
