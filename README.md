# SmartFleet - Sistema de Controle de Frota Logística

## Projeto Integrador Final
Disciplina: Desenvolvimento de Interfaces
Instituição: UniCEUB
Ano: 2026

## Integrantes
- Fabio Cruz
- Vinicius

## Tema
Tema 6 - Sistema de Controle de Frota Logística.

## Objetivo
Desenvolver um sistema web para gerenciamento de
veículos e entregas, simulando uma central de
operações logísticas com monitoramento periódico.

## Tecnologias utilizadas
- HTML5
- CSS3
- JavaScript
- MockAPI
- REST API
- JSON
- Flexbox
- CSS Grid
- Visual Studio Code
- Live Server

## Funcionalidades
- Dashboard com indicadores dinâmicos.
- Cadastro, consulta, edição e exclusão de veículos.
- Cadastro, consulta, edição e exclusão de entregas.
- Pesquisa de veículos.
- Filtro por status.
- Associação entre veículos e entregas.
- Formatação monetária em reais.
- Interface responsiva.
- Atualização automática a cada 30 segundos.

## Regras de negócio
- Bloqueio de placas duplicadas.
- Bloqueio da exclusão de veículos com entregas vinculadas.
- Veículos em manutenção recebem a classe CSS .erro.
- Veículos em manutenção não podem receber novas entregas.

## Integração com API
A aplicação utiliza a plataforma MockAPI para
armazenamento e gerenciamento de dados fictícios.

Recursos:
- /veiculos
- /entregas

Métodos HTTP:
- GET: consultar registros.
- POST: cadastrar registros.
- PUT: atualizar registros.
- DELETE: excluir registros.

## Estrutura do projeto
- index.html: estrutura da interface.
- style.css: estilização e responsividade.
- script.js: funcionalidades e integração com API.
- README.md: documentação.

## Como executar
1. Abrir a pasta SmartFleet no Visual Studio Code.
2. Abrir o arquivo index.html.
3. Executar a extensão Live Server (Go Live).
4. Acessar a aplicação pelo navegador.
5. Manter conexão com a internet para acessar a API.

## Testes realizados
- Cadastro de veículos.
- Edição de veículos.
- Exclusão de veículos.
- Cadastro de entregas.
- Edição de entregas.
- Exclusão de entregas.
- Pesquisa e filtros.
- Bloqueio de placas duplicadas.
- Proteção de veículos com entregas vinculadas.
- Consultas automáticas à API.

## Observações
O sistema possui finalidade acadêmica e utiliza
dados fictícios. As validações são realizadas no
front-end, e o monitoramento é simulado por
consultas periódicas à API.

## Conclusão
O SmartFleet demonstra a aplicação prática dos
conceitos de desenvolvimento de interfaces,
integração com APIs REST, manipulação do DOM,
CRUD e gerenciamento dinâmico de informações.