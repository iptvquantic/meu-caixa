# Histórico de versões

## 2.7.1 — 04/12/2026
- Novo lançamento no celular: a folha inteira cabe na tela, sem precisar rolar. Lançar com IA, Entrada/Saída/Investir,
  o valor, como pagou (e as parcelas no cartão), a categoria, a descrição, a data e o Salvar: as mesmas partes, na
  mesma ordem, só mais juntas. No Lançar com IA, o título e "Foto não fica salva" ficam na mesma linha e, no celular
  largo, os botões têm o ícone ao lado. "Pagou com" e "Data" ficaram sem o título em cima (os botões falam por si; o
  leitor de tela continua lendo os dois) e Hoje, Ontem e o dia ficam numa linha só.
- As categorias usam o espaço que sobra: nos celulares comuns aparecem 2 a 3 linhas, as mais usadas primeiro, e a
  grade rola por dentro, com a última linha sumindo aos poucos para mostrar que tem mais. A categoria escolhida (ao
  editar, pela descrição ou pela IA) fica sempre à vista na grade.
- Celular muito baixo (menos de 700 px de tela útil): a folha ainda pode rolar um pouco, com o Salvar sempre à vista.
  No PC, nada mudou.

## 2.7.0 — 07/11/2026
- Cadastro sem depender de e-mail: o e-mail padrão do Supabase só chega para a equipe do projeto, então o cliente
  não recebia a confirmação. Agora a conta é criada já confirmada (função nova "conta") e a pessoa entra na hora.
  Para ninguém criar contas em massa: até 5 cadastros por endereço e 60 no total por hora (o endereço vira um código
  embaralhado, o IP nunca é guardado), e "cadastro fechado" no Supabase continua valendo.
- Esqueceu a senha: além do e-mail (que só chega para a equipe), a tela de entrada mostra "Pedir o link no WhatsApp"
  com o e-mail da pessoa. No painel Clientes, o dono toca em "Link de nova senha" e manda pelo WhatsApp do cliente
  (ou copia). Só master/admin geram o link, e nunca para conta de administrador.
- Banco: migração 05 (tabela do limite de cadastros, só a função usa). Testado no Postgres de verdade.

## 2.6.1 — 06/11/2026
- Lançar falando: quando o reconhecimento de voz escreve o valor como hora ("onze e quarenta" → "11h40" ou "11:40"),
  o app entende R$ 11,40 e lança na hora, sem perguntar "Quanto foi?". Horário de verdade continua horário ("às
  12h30", "11h40 da manhã") e, se a frase já tem outro valor, nada muda. No lançamento escrito, um horário que ficou na
  frase ("almoço às 12h30 25") não é mais confundido com o valor.
- Comprovante por foto: quando o nome do lugar aparece no cupom ou na via da maquininha, ele vira a descrição
  ("SUPERMERCADO BARCELOS LTDA" → "Supermercado Barcelos"), como referência de onde foi a compra. Foto só dos valores
  continua lançando com a descrição do que foi ("Mercado") e a categoria certa. A empresa da maquininha (Cielo, Stone…)
  e a bandeira do cartão nunca viram o nome da loja. Conferido com o modelo de visão de verdade em fotos de exemplo.

## 2.6.0 — 06/11/2026
- Fugas de gastos (novo, no Menu do celular e no menu lateral do PC; liga e desliga em Ajustes → Recursos do app, sem
  apagar nada): lê os gastos dos últimos 90 dias e mostra, em 10 áreas, onde o dinheiro escapa: assinaturas
  esquecidas (também o mesmo valor que cai todo mês), entrega de comida e lanches, compras por impulso, contas
  superfaturadas (internet, celular e as contas que subiram de um mês para o outro), taxas bancárias, seguros,
  energia e gás, transporte, entretenimento e pequenos gastos recorrentes. Compra parcelada no cartão pesa pela
  parcela de cada mês, não pelo valor inteiro.
- Cada fuga vem com economia possível por mês, dificuldade para cortar, impacto na qualidade de vida e prioridade,
  os itens que mais pesam e uma dica prática. Pessoas na casa e renda mensal (vem a média das entradas; dá para
  digitar) ajustam a análise. Nas fugas de hábito, um toque cria o limite de gasto sugerido em Metas.
- Plano de 30 dias em 4 semanas, só com o que apareceu nos gastos, com passos para marcar e o dia do plano. Sem
  prisão financeira: o plano mantém uma verba livre por semana para lazer e comida pronta.
- Auditoria com IA (opcional, 1 da cota diária): a IA lê o resumo do detector, a casa e a renda e escreve o parecer
  de auditor com o plano. Passa pela função "ai" do servidor, como o Assistente.
- No Início, uma linha discreta no resumo do mês: quanto pode ficar no bolso, com o atalho Ver fugas.
- Tutorial do app, só para quem quiser: conta nova recebe uma pergunta discreta (sem travar a tela) com Fazer o tour,
  Mais tarde ou Não, obrigado. "Mais tarde" pergunta de novo depois de 24 h, no máximo mais uma vez; ignorar conta
  como mais tarde; a escolha vale em todos os aparelhos. O tour destaca o saldo, o Lançar com IA, o botão de novo
  lançamento, Extrato, Relatórios e o Menu (no PC, Fugas de gastos e Ajustes). Funciona com teclado (setas, Esc) e
  leitor de tela. Para ver de novo: Menu → Tutorial do app (no PC, Ajustes).
- Novo lançamento: no PC o cursor já começa no R$, pronto para digitar o valor, mesmo com o Lançar com IA ligado
  (no celular continua piscando no R$ sem abrir o teclado sozinho).
- Lançar falando ou escrevendo: a descrição guarda tudo o que foi dito (cliente, loja, para quem), e não um resumo:
  "entrada 30 venda IPTV cliente Odair" fica "Venda IPTV cliente Odair". O aviso de lançamento mostra a descrição.
  "20 reais e 50 centavos" é um valor só (R$ 20,50); a parcela falada por extenso ("parcela três de doze") fica
  "3/12". A voz espera 2 segundos de silêncio antes de enviar (pausas normais não cortam a frase).
- Conta nova recebe só as categorias básicas (29, genéricas); cada pessoa cria as suas. A página Categorias explica
  isso enquanto só houver as básicas. Testado no Postgres de verdade.

## 2.5.0 — 29/10/2026
- Painel de clientes (só para o dono, conta master/admin): página Clientes no menu lateral do PC e no Menu do
  celular. Mostra quantos estão em teste, pagantes, vencem em 7 dias, vencidos e bloqueados (cada número filtra a
  lista), busca por nome, e-mail ou WhatsApp e, por cliente, plano, validade, cadastro, quantos lançamentos fez, o
  último e o último acesso. Nunca mostra valores nem descrições dos lançamentos dos clientes.
- Liberar plano depois do pagamento em dois toques: Mensal, Trimestral ou Anual (cada botão já mostra o preço e até
  quando fica), +7 dias de cortesia, Bloquear (só leitura, nada é apagado) e Desbloquear, sempre com confirmação.
  O aviso tem Desfazer: volta exatamente ao que era antes do ajuste.
- Cobrar no WhatsApp: abre a conversa com o cliente com a data de vencimento e os links de pagamento dos planos.
- Segurança: tudo passa por funções do banco que conferem se quem pede é o dono e registram cada mudança (quem,
  em quem, o que era e o que ficou). Conta master/admin não muda pelo painel. Cliente comum não vê nem chama nada
  disso (testado no Postgres de verdade).

## 2.4.0 — 29/10/2026
- Voz que envia sozinha: toque em Falar, fale normalmente e, quando você parar de falar, o app envia (sem
  precisar tocar em Enviar). Um medidor de volume mostra que está ouvindo; com barulho alto o tempo todo, é só
  tocar em Enviar. Sem voz nenhuma, ele avisa para falar mais perto. No iPhone, se o aparelho não liberar o
  medidor, fica o botão Enviar; dois toques seguidos em Falar não abrem dois microfones.
- Voz que funciona de primeira: o áudio vira WAV de 16 kHz no próprio celular (o formato do reconhecimento de
  voz), sem o silêncio das pontas e com o volume ajustado. Antes, o primeiro áudio às vezes era recusado pelo
  serviço de transcrição ("erro 413") e o app pedia para repetir. Microfone com redução de ruído e de eco.
- Transcrição mais precisa: modelo completo de reconhecimento de voz (o rápido fica de reserva), com o vocabulário
  da pessoa (nomes de clientes, lojas, cartões e categorias criadas por ela); frases que o reconhecimento inventa
  no silêncio ("Obrigado.", "Legendas…") são descartadas.
- A IA entende a frase inteira, com o jeito de cada pessoa (categorias com exemplos dela, cartões, contas fixas e
  lançamentos parecidos):
  - "pagamento cartão pai parcela com pix 3/12 350" vira saída por PIX com "3/12" na descrição (antes virava
    compra no cartão de crédito da pessoa);
  - "cartão da Bruna 300" (cartão de outra pessoa) é saída; "comprei em 10x no cartão" é compra parcelada;
  - "Entrada Joaquim 30" é entrada, sem "Entrada" na descrição; valor por extenso ("trezentos e cinquenta") vira
    número; uma frase com dois valores vira dois lançamentos;
  - "paguei o aluguel", sem valor, marca a conta fixa com o valor dela;
  - a categoria é pelo que foi ("pix 35 ifood" vai para o iFood, não para "PIX enviado");
  - a forma de pagamento só aparece na confirmação quando foi dita.
- Faltou o valor ("Uber", "parcela do pai"): o app pergunta "Quanto foi?" e a resposta completa o lançamento.
- Depois de lançar, o aviso mostra o que foi ouvido e tem Desfazer e Corrigir (abre o lançamento já preenchido);
  com vários lançamentos, Desfazer e Ver. Na conversa do Assistente também.
- Frase simples e clara ("mercado 52,90", "joaquim 30") continua lançando na hora, sem gastar a IA; IA ocupada ou
  fora do ar: o lançamento rápido resolve o que der e, sem valor, a mensagem diz o que fazer.
- "Apaga isso" falado desfaz o último lançamento do assistente.
- Avaliação com o modelo de verdade antes de publicar: 65 frases no jeito do dono (faladas e escritas).

## 2.3.2 — 15/10/2026
- "Lançar com IA" em destaque: cartão dourado no Início (logo abaixo do saldo) e no topo do Novo lançamento,
  com botões grandes para Tirar foto, Escolher foto, Falar e Escrever. Pode ser desligado em Ajustes →
  Recursos do app (nada é apagado).
- Tipo automático: o assistente descobre sozinho se é entrada, saída, cartão ou investimento. Palavras como
  "recebi", "paguei", "investi", "no cartão" ou "3x" decidem; sem elas, vale o jeito de cada pessoa: o que ela
  já lançou com as mesmas palavras (o cliente "Joaquim" é entrada; a Netflix sempre no cartão vai para o
  cartão), os nomes das categorias dela ("Venda de IPTV" é entrada) e o ícone (uber é gasto). A aba tocada no
  formulário vence as pistas. Corrige "iptv vanessa 30", que entrava como saída em Assinaturas.
- Tirar foto na hora: no celular abre a câmera traseira do aparelho; no computador, a webcam dentro do app.
  A foto é reduzida no aparelho, lida pela IA e descartada: não fica salva no app nem no servidor (a câmera
  desliga logo depois). O aviso do lançamento diz "foto descartada".
- Comprovante por foto entende o lado: PIX recebido vira entrada, aplicação vira investimento e compra no
  crédito vai para o cartão; num PIX sem o nome da pessoa, quem costuma pagar a ela vira entrada.
- "Paguei a fatura" não lança de novo o que já está nas compras do cartão (a não ser que a fatura seja uma
  conta fixa cadastrada).
- Robô do WhatsApp: quando a Meta bloqueia o app ("API access blocked"), o aviso do dono explica e leva direto
  ao painel da Meta, em vez de culpar o ID do número.
- Avisos (toasts) ocupam a largura da tela no celular, sem quebrar o texto em várias linhas.

## 2.3.1 — 15/10/2026
- Senha nova (cadastro e troca) com pelo menos 8 caracteres, letras e números, com a regra à vista.
- Segurança: política de conteúdo (CSP) com o hash de cada script no app e na página inicial; o app no ar
  não abre dentro de moldura de outro site.
- Funções publicadas com entrada mínima (o código vem do commit do GitHub), sem cópia manual de código.

## 2.3.0 — 15/10/2026
- Assistente no app: no Novo lançamento (botão +) você fala 🎤, escreve ou manda a foto/print do comprovante 📷
  e ele lança na hora ("mercado 52,90", "recebi 300 pix", "notebook 3.600 12x", "paguei aluguel"), com
  Desfazer. É o mesmo "cérebro" do robô do WhatsApp, pela função do servidor e com o login da pessoa.
- Comprovante por foto: cupom, nota, PIX, TED ou via da maquininha viram saída com valor, data, loja e a
  categoria certa (no crédito, vai para o cartão com as parcelas). A foto só é lida pela IA: não fica guardada.
- O Conselheiro IA virou Assistente: na mesma conversa lança, responde saldo, fatura e contas (como o robô) e
  responde perguntas livres com o histórico, por texto, voz ou foto.
- Robô do WhatsApp: o cliente só vê "Conectar meu WhatsApp" quando o robô está de fato recebendo mensagens;
  o número de atendimento do dono nunca é usado pelo robô; o dono vê os números da conta com o estado de
  cada um e ativa um número novo com PIN no próprio app, com os caminhos da tela atual da Meta.
- IA: modelo reserva trocado (o antigo saiu do ar na Groq) e leitura de imagem com o modelo de visão atual.
- Novo lançamento no celular abre sem o teclado: o cursor fica piscando no R$ e o teclado só aparece quando
  você toca no valor. No PC continua com o foco no valor.
- Menu lateral do PC encolhe para uma coluna de ícones (com o nome ao passar o mouse) e volta ao normal no
  mesmo botão; a escolha fica salva. Em telas de PC estreitas já começa encolhido.
- Ícones dentro dos quadros 25% maiores e textos maiores em listas, painéis, menu e barra do celular.
- Tema Automático: escuro ou claro, igual ao celular ou computador.
- "Deixe o caixa no automático" virou um guia com progresso: conectar o WhatsApp, contas fixas, conta
  automática, cartão, meta, chave PIX e instalar o app; some quando tudo estiver pronto (ou em Ocultar).
- Resumo do mês refeito: resultado do mês e até 4 pontos com ícone, em ordem de importância (atrasos e
  limites primeiro). Comparação justa com o mês anterior: até o mesmo dia, e não contra o mês inteiro.
  Novo: quanto dá para gastar por dia sem fechar o mês no vermelho; meses por extenso.
- Relatórios: setas de comparação em cada número, saldo como linha de total, gráfico com a linha do saldo,
  tabela dos meses (toque para abrir o mês) com a média dos meses fechados, sem meses vazios antes de começar.
- Contas fixas: quanto já foi pago e recebido no mês. Metas: quanto dá por dia até o fim do mês.
- Cartão no saldo: explicação com exemplo; conta fixa no cartão entra certo no modo "pela data da compra".
- Página inicial nova no mesmo endereço, com a cara do app. Quem já tem conta no aparelho (ou abre o app
  instalado) vai direto para o app; "Começar grátis" abre o cadastro.
- Robô do WhatsApp: descobre sozinho o número da conta (não depende mais do WHATSAPP_PHONE_ID certo) e o
  aviso do dono diz exatamente o que corrigir, com links diretos.
- "Deixe o caixa no automático" só sugere o WhatsApp quando o robô está pronto para os clientes.

## 2.2.1 — 09/10/2026
- Robô do WhatsApp se ativa sozinho na Meta: quando o dono abre Ajustes, o app pede à função para cadastrar o
  webhook e ligar a conta do WhatsApp ao app, e mostra o resultado (ou o que falta, em português claro).
  Clientes não veem esse aviso.
- Toda chamada do robô à Meta leva a prova da chave secreta do app (token vazado sozinho não serve).
- Correção: abrir o app direto em Ajustes não dispara mais a conferência antes do login carregar.

## 2.2.0 — 09/10/2026
- Robô do WhatsApp: lançar mandando mensagem ou áudio ("mercado 52,90", "recebi 300 pix", "notebook 3.600 12x",
  "uber 23 ontem"), marcar conta fixa ("paguei aluguel"), desfazer, consultar saldo, fatura, contas e metas, e
  perguntar qualquer coisa à IA. Conecta em Ajustes → WhatsApp com um código; dá para desligar em Ajustes.
  Um número conectado só passa para outra conta depois de desconectado; "desfazer" vale até 30 minutos.
- Lançamento rápido entende pontuação ("uber 23 ontem.", "uber, ontem, 23") também no app.
- Botões que abrem links não aparecem mais sublinhados.
- IA preparada para a chave nova do Supabase (a chave antiga deixa de funcionar no fim de 2026).

## 2.1.1 — 09/10/2026
- Backup corrigido: restaurar na mesma conta não duplica lançamentos; restaurar numa conta nova traz
  tudo — lançamentos, cartões (cada compra no cartão certo), contas fixas, metas, categorias com ícone
  e as marcações de "pago". Backup da versão antiga (1.x) continua aceito.
- `novo.html` (endereço usado na troca de versão) agora leva direto ao app.
- Testes, banco (schema e migrações) e a função da IA guardados no repositório em `dev/`.
- Banco otimizado: índices nas chaves estrangeiras, regras de acesso calculadas uma vez por consulta
  e só as permissões que o app usa. Nenhum dado alterado.

## 2.1 — 08/10/2026
- App instalável (celular e PC), abre sem internet com os últimos dados e tem atalho "Novo lançamento".
- Contas fixas a pagar e a receber: situação do mês (pago, atrasado, a vencer), cobrança pelo WhatsApp
  com PIX, botão "Recebi"/"Paguei" que já preenche o lançamento e lançamento automático opcional.
- Metas: limite de gasto por categoria, meta de faturamento e objetivo de guardar.
- Contas fixas e Metas podem ser ligadas ou desligadas em Ajustes, sem apagar dados.
- A IA passou a considerar contas fixas e metas.

## 2.0 — 08/10/2026
- Saída do Firebase para o Supabase (São Paulo): login com e-mail e senha, cada pessoa só acessa os
  próprios dados (regra no banco), 15 dias grátis definidos no servidor. Dados da versão antiga migrados.
- Interface nova: temas Escuro, Claro e Cyber; barra inferior com botão central no celular e menu lateral no PC.
- Ícone automático pelo nome (farmácia → pílula) e escolha livre de ícone ou emoji.
- Lançamento rápido por texto ("notebook 3.600 12x"), cartão com faturas e parcelas, investimentos,
  relatórios com gráficos e PDF.
- Conselheiro com IA rodando numa função do Supabase, com limite diário.
