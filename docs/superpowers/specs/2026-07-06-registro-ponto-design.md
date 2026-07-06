# Sistema de Registo de Ponto — Design

**Data:** 2026-07-06
**Contexto:** Sistema para um cliente em Portugal, controlo interno de assiduidade (sem exigência formal da ACT nesta versão).

## Objetivo

Web app onde funcionários registam entrada/saída de trabalho pelo navegador do próprio telemóvel, com captura e validação de localização (geofencing por local de trabalho). Painel de administração completo para gerir locais, funcionários e consultar/exportar registos.

Fora de escopo nesta versão: integração com WhatsApp (removida do pedido original), fila offline de registos, exigências formais de fiscalização (ACT), testes E2E automatizados.

## Arquitetura

- **Frontend + Backend:** Next.js (App Router), hospedado na Vercel (plano gratuito).
- **Base de dados / Auth:** Supabase (Postgres + Auth), plano gratuito.
- **Funcionário:** acede pelo navegador do telemóvel, login único com sessão persistente (não repete login a cada registo).
- **Admin:** login separado em `/admin`.
- **Validação de geofencing:** feita inteiramente no servidor (Route Handler / Server Action do Next.js), nunca confiando apenas no cálculo do cliente — evita que alterar o app no telemóvel contorne a regra do raio.

## Modelo de dados (Postgres)

- **`users`** — id, nome, e-mail, senha (via Supabase Auth), papel (`funcionario` | `admin`), ativo (bool).
- **`locais_trabalho`** — id, nome, latitude, longitude, raio_metros.
- **`funcionario_locais`** — funcionario_id, local_id (relação muitos-para-muitos; um funcionário pode estar vinculado a vários locais).
- **`registros_ponto`** — id, funcionario_id, tipo (`entrada` | `saida_almoco` | `volta_almoco` | `saida`), timestamp (UTC), latitude, longitude, accuracy_metros, local_id (local que validou a distância).
- **`consentimentos`** — funcionario_id, aceite_em (registo do aceite do aviso de RGPD sobre uso de localização).

Regra de sequência diária (entrada → saída_almoco → volta_almoco → saida) é derivada consultando o último registo do dia do funcionário; não há coluna de "estado atual" separada.

## Fluxos principais

### Bater ponto (funcionário)
1. Funcionário abre a página já autenticado (sessão persistente).
2. Servidor determina o próximo tipo de registo esperado (com base no último registo do dia) e a UI mostra só esse botão.
3. Ao clicar, o navegador captura lat/long/accuracy via `navigator.geolocation`.
4. Servidor valida, em ordem: (a) sequência correta, (b) `accuracy` aceitável (limite configurável, default 100m), (c) distância dentro do raio de pelo menos um local vinculado ao funcionário.
5. Se tudo válido, grava o registo e confirma na tela. Qualquer falha bloqueia a gravação e mostra o motivo específico.

### Consentimento RGPD
No primeiro login, o funcionário vê um aviso sobre uso de localização; o botão de bater ponto só é liberado após o aceite (gravado em `consentimentos`).

### Admin
- Dashboard com filtro por funcionário / data / local.
- CRUD de locais de trabalho (nome, coordenadas, raio).
- CRUD de funcionários, com vínculo a um ou mais locais.
- Exportação CSV do período filtrado (funcionário, tipo, data/hora, local, coordenadas).

## Tratamento de erros e casos de borda

- Permissão de localização negada → instrução para habilitar nas configurações do navegador.
- Fora do raio de todos os locais vinculados → mensagem com distância atual vs. permitida; nada é gravado.
- Accuracy ruim → pede repetir a leitura antes de bloquear definitivamente.
- Tentativa de repetir/pular tipo de registo → botão correspondente não aparece; servidor também rejeita (defesa dupla).
- Sem internet no momento do registo → erro explícito, sem fila offline nesta versão.
- Funcionário sem nenhum local vinculado → bloqueio com mensagem para contactar o admin (erro de configuração).

## Testes

- Testes unitários para: cálculo de distância/geofencing e regra de sequência de registos (lógica de negócio central).
- Teste manual guiado do fluxo completo no navegador mobile, incluindo simulação de localização fora do raio via devtools.
- Sem testes E2E automatizados nesta versão.

## Decisões descartadas / fora de escopo

- Integração com WhatsApp (pedido original incluía notificações ao admin e funcionário; removida a pedido do cliente durante o brainstorming).
- Conformidade formal com exigências de fiscalização da ACT (Portugal) — pode ser adicionada em versão futura se necessário.
- Fila de registos offline.
