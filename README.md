# Portfólio | Ed Fernandes

Meu portfólio de desenvolvedor full stack, no ar em **[devfernandes.com.br](https://devfernandes.com.br)**.

É um painel com seis telas: início, testar projetos, projetos, certificados, números e contato. Tudo é feito em HTML, CSS e JavaScript puros, sem framework e sem etapa de build.

## O que tem

- **Início:** projeto em destaque que troca sozinho, indicadores com mini gráficos, o que eu faço por área e faixas de projetos por tipo.
- **Testar projetos:** 14 projetos rodando dentro da página, com prévia em computador, tablet e celular.
- **Projetos:** os 19 projetos com filtro por tipo e tecnologia, ordem e detalhes de cada um.
- **Certificados:** graduação, formações e os 13 certificados da Alura com link de validação.
- **Números:** gráficos em SVG feitos à mão (atividade por ano, projetos por tipo, tecnologias, certificados por área) e uma linha do tempo.
- **Contato:** canais diretos e formulário que envia para o meu e-mail.
- Busca de projetos e certificados (atalho `/`), SEO com dados estruturados e prévia de link para WhatsApp e LinkedIn.

## Estrutura

| Pasta ou arquivo | O que é |
|---|---|
| `index.html` | A página com as seis telas |
| `css/painel.css` | Todo o visual |
| `js/dados.js` | Conteúdo: projetos, formações e cursos |
| `js/painel.js` | Telas, busca, filtros, gráficos e formulário |
| `IMGS/` | Imagens dos projetos |
| `projetos/` | Projetos menores que rodam na tela "Testar" |
| `img/` | Foto, ícone e imagem de compartilhamento |

## Rodar no computador

```bash
python -m http.server 5173
```

Depois abra `http://localhost:5173`.

## Versões anteriores

Este repositório começou como um portfólio com o tema Material Dashboard. O histórico de commits guarda essa versão.
