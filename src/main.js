import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://' + 'nojabbyqgiuahulcfaac' + '.supabase.co';
const SUPABASE_KEY = 'sb_publishable_TDIBpep_lQesBvY3thEppw_r-Yo19wG';

const banco = createClient(SUPABASE_URL, SUPABASE_KEY);

const vitrine = document.getElementById('vitrine');
const buscaTexto = document.getElementById('buscaTexto');
const filtroBlindado = document.getElementById('filtroBlindado');
const ordenarPreco = document.getElementById('ordenarPreco');
const contadorEstoque = document.getElementById('contadorEstoque');
const modal = document.getElementById('modalDetalhes');

let todosVeiculos = new Array();
let modoAdminAtivo = false;
let carroAtualModal = null;

const FOTO_PADRAO =
  "data:image/svg+xml;utf8,<svg xmlns='http://w3.org' width='800' height='500'><rect width='100%' height='100%' fill='%2318181b'/><text x='50%' y='50%' fill='%23d4af37' font-family='sans-serif' font-size='26' font-weight='bold' text-anchor='middle' dominant-baseline='middle'>ZM MOTORS • ALPHAVILLE</text></svg>";

async function carregarEstoque() {
  const { data, error } = await banco
    .from('veiculos')
    .select('*')
    .order('id', { ascending: false });

  if (error) {
    vitrine.innerHTML = `<p style="color:#ef4444;">Erro ao carregar estoque: ${error.message}</p>`;
    return;
  }

  todosVeiculos = data || new Array();
  aplicarFiltros();
}

function renderizarCarros(lista) {
  vitrine.innerHTML = '';
  if (contadorEstoque) {
    contadorEstoque.innerText = `${lista.length} ${
      lista.length === 1 ? 'veículo exclusivo' : 'veículos exclusivos'
    }`;
  }

  if (lista.length === 0) {
    vitrine.innerHTML =
      '<p style="color:#a1a1aa;">Nenhum veículo encontrado com esse filtro.</p>';
    return;
  }

  lista.forEach((carro) => {
    const precoNum = Number(carro.preco);
    const precoFmt = precoNum.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });

    const financiado = precoNum * 0.7;
    const parcelaEst = (financiado * 0.0149) / (1 - Math.pow(1 + 0.0149, -48));
    const parcelaFmt = parcelaEst.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });

    const fotoValida =
      carro.imagem_url && carro.imagem_url.includes('supabase.co');
    const foto = fotoValida ? carro.imagem_url : FOTO_PADRAO;

    const seloBlindado = carro.blindado
      ? `<span class="badge-blindado">🛡️ BLINDADO</span>`
      : '';
    const seloCor = carro.cor
      ? `<span class="badge-cor">${carro.cor}</span>`
      : '';
    const msgWhats = encodeURIComponent(
      `Olá! Tenho interesse no ${carro.marca} ${carro.modelo} (${carro.ano}) no site da ZM Motors.`
    );
    const linkWhats = 'https://wa.me' + msgWhats;

    const btnExcluir = modoAdminAtivo
      ? `<button onclick="removerCarro(${carro.id})" style="background:#ef4444;color:#fff;border:none;padding:9px;width:100%;margin-top:10px;border-radius:6px;cursor:pointer;font-weight:bold;">🗑️ Excluir Veículo</button>`
      : '';

    vitrine.innerHTML += `
      <div class="card">
        <div class="card-img-wrap">
          ${seloBlindado}
          ${seloCor}
          <img src="${foto}" alt="">
        </div>
        <div class="card-body">
          <div class="marca">${carro.marca}</div>
          <div class="modelo">${carro.modelo}</div>
          <div class="specs-mini">
            <span>${carro.ano}</span>
            <span>${carro.km || '0 km'}</span>
            <span>${carro.potencia || 'Sport'}</span>
          </div>
          <div class="preco">${precoFmt}</div>
          <div class="parcela-mini">ou entrada + 48x de <strong>${parcelaFmt}</strong></div>
          <div class="card-actions">
            <button class="btn-detalhes" onclick="abrirFicha(${
              carro.id
            })">Ficha Técnica</button>
            <a class="btn-whatsapp" href="${linkWhats}" target="_blank">WhatsApp</a>
          </div>
          ${btnExcluir}
        </div>
      </div>
    `;
  });
}

function atualizarSimulacao() {
  if (!carroAtualModal) return;
  const preco = Number(carroAtualModal.preco);
  const elEntrada = document.getElementById('simEntrada');
  const elParcelas = document.getElementById('simParcelas');
  const elResultado = document.getElementById('simResultado');
  const elWhats = document.getElementById('modalWhats');

  if (!elEntrada || !elParcelas || !elResultado) return;

  const entrada = Number(elEntrada.value) || preco * 0.3;
  const parcelas = Number(elParcelas.value) || 48;
  const financiado = Math.max(preco - entrada, 0);
  const taxa = 0.0149;
  const parcela =
    financiado > 0
      ? (financiado * taxa) / (1 - Math.pow(1 + taxa, -parcelas))
      : 0;

  const parcelaFmt = parcela.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
  const entradaFmt = entrada.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });

  elResultado.innerHTML = `Entrada de <strong>${entradaFmt}</strong> + <strong>${parcelas}x de ${parcelaFmt}</strong>*`;

  if (elWhats) {
    const msg = encodeURIComponent(
      `Olá! Simulei o ${carroAtualModal.marca} ${carroAtualModal.modelo} com entrada de ${entradaFmt} + ${parcelas}x de ${parcelaFmt}.`
    );
    elWhats.href = 'https://wa.me' + msg;
  }
}

window.abrirFicha = (id) => {
  const carro = todosVeiculos.find((c) => c.id === id);
  if (!carro || !modal) return;
  carroAtualModal = carro;

  const fotoValida =
    carro.imagem_url && carro.imagem_url.includes('supabase.co');
  document.getElementById('modalImg').src = fotoValida
    ? carro.imagem_url
    : FOTO_PADRAO;
  document.getElementById('modalMarca').innerText = carro.marca;
  document.getElementById('modalModelo').innerText = carro.modelo;
  document.getElementById('modalPreco').innerText = Number(
    carro.preco
  ).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const elEntrada = document.getElementById('simEntrada');
  if (elEntrada) elEntrada.value = Math.round(Number(carro.preco) * 0.3);

  document.getElementById('modalFicha').innerHTML = `
    <div class="ficha-item"><span>Ano</span><strong>${carro.ano}</strong></div>
    <div class="ficha-item"><span>KM</span><strong>${
      carro.km || 'Consulte'
    }</strong></div>
    <div class="ficha-item"><span>Potência</span><strong>${
      carro.potencia || 'Consulte'
    }</strong></div>
    <div class="ficha-item"><span>0-100 km/h</span><strong>${
      carro.aceleracao || 'Consulte'
    }</strong></div>
    <div class="ficha-item"><span>Cor</span><strong>${
      carro.cor || 'Exclusiva'
    }</strong></div>
    <div class="ficha-item"><span>Blindagem</span><strong>${
      carro.blindado ? 'Sim (Nível III-A)' : 'Não'
    }</strong></div>
  `;

  atualizarSimulacao();
  modal.style.display = 'flex';
};

const elEnt = document.getElementById('simEntrada');
const elPar = document.getElementById('simParcelas');
const elFec = document.getElementById('fecharModal');
if (elEnt) elEnt.addEventListener('input', atualizarSimulacao);
if (elPar) elPar.addEventListener('change', atualizarSimulacao);
if (elFec)
  elFec.addEventListener('click', () => {
    modal.style.display = 'none';
  });

window.removerCarro = async (id) => {
  if (!confirm('Remover este veículo do estoque?')) return;
  await banco.from('veiculos').delete().eq('id', id);
  carregarEstoque();
};

function aplicarFiltros() {
  const termo = buscaTexto.value.toLowerCase();
  const blind = filtroBlindado.value;
  const ordem = ordenarPreco ? ordenarPreco.value : 'recentes';

  let filtrados = todosVeiculos.filter((c) => {
    const okTexto =
      c.marca.toLowerCase().includes(termo) ||
      c.modelo.toLowerCase().includes(termo);
    const okBlind =
      blind === 'todos' ||
      (blind === 'sim' && c.blindado) ||
      (blind === 'nao' && !c.blindado);
    return okTexto && okBlind;
  });

  if (ordem === 'maior') {
    filtrados.sort((a, b) => Number(b.preco) - Number(a.preco));
  } else if (ordem === 'menor') {
    filtrados.sort((a, b) => Number(a.preco) - Number(b.preco));
  }

  renderizarCarros(filtrados);
}

if (buscaTexto) buscaTexto.addEventListener('input', aplicarFiltros);
if (filtroBlindado) filtroBlindado.addEventListener('change', aplicarFiltros);
if (ordenarPreco) ordenarPreco.addEventListener('change', aplicarFiltros);

const btnAdmin = document.getElementById('btnAbrirAdmin');
if (btnAdmin) {
  btnAdmin.addEventListener('click', () => {
    const senha = prompt('Digite a senha do lojista:');
    if (senha === 'zm2026') {
      modoAdminAtivo = true;
      const painel = document.getElementById('painelAdmin');
      if (painel) {
        painel.style.display = 'block';
        painel.scrollIntoView({ behavior: 'smooth' });
      }
      aplicarFiltros();
    } else if (senha !== null) {
      alert('Senha incorreta.');
    }
  });
}

const btnAdd = document.getElementById('btnAdicionar');
if (btnAdd) {
  btnAdd.addEventListener('click', async () => {
    const status = document.getElementById('statusAdmin');
    const marca = document.getElementById('cadMarca').value.toUpperCase();
    const modelo = document.getElementById('cadModelo').value;
    const ano = document.getElementById('cadAno').value;
    const preco = Number(document.getElementById('cadPreco').value);
    const km = document.getElementById('cadKm').value;
    const potencia = document.getElementById('cadPotencia').value;
    const aceleracao = document.getElementById('cadAceleracao').value;
    const cor = document.getElementById('cadCor').value;
    const blindado = document.getElementById('cadBlindado').checked;
    const inputFoto = document.getElementById('cadFotoArquivo');
    const arquivo =
      inputFoto && inputFoto.files ? inputFoto.files.item(0) : null;

    if (!marca || !modelo || !preco || !arquivo) {
      status.style.color = '#ef4444';
      status.innerText = 'Preencha Marca, Modelo, Preço e Foto.';
      return;
    }

    status.style.color = '#fff';
    status.innerText = 'Enviando foto...';

    const nomeArq = Date.now() + '_' + arquivo.name.replace(/\s+/g, '_');
    const { error: upErr } = await banco.storage
      .from('fotos-carros')
      .upload(nomeArq, arquivo);

    if (upErr) {
      status.style.color = '#ef4444';
      status.innerText = 'Erro na foto: ' + upErr.message;
      return;
    }
    const { data: urlData } = banco.storage
      .from('fotos-carros')
      .getPublicUrl(nomeArq);
    const item = {
      marca,
      modelo,
      ano,
      preco,
      km,
      potencia,
      aceleracao,
      cor,
      blindado,
      imagem_url: urlData.publicUrl,
    };
    const { error } = await banco.from('veiculos').insert(new Array(item));
    if (error) {
      status.style.color = '#ef4444';
      status.innerText = 'Erro ao salvar: ' + error.message;
    } else {
      status.style.color = '#22c55e';
      status.innerText = 'Publicado com sucesso!';
      carregarEstoque();
    }
  });
}
carregarEstoque();
