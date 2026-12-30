// Central Post - catálogo de modelos e montagem de carrossel. Serve no computador e no celular (não fala com a tela).
// Linha do catálogo: [desenho, esquema (e escuro, c claro, m cor da marca, p neutro, k papel), grupo, nome, linha de cima, título, apoio, {mais textos, r: 1 = só restaurante, fmt: formato}]
var CAT = (function () {
  var C = {}, DS = typeof DZ !== 'undefined' ? DZ : require('./desenhos.js'), E = { e: 'escuro', c: 'claro', m: 'marca', p: 'painel', k: 'papel' };
  C.FORMATOS = { post: ['Post 4:5', 1080, 1350], retrato: ['Retrato 3:4', 1080, 1440], quadrado: ['Quadrado', 1080, 1080], story: ['Story e Reels', 1080, 1920] };
  C.TIPOS = [['post', 'Posts'], ['carrossel', 'Carrossel'], ['continuo', 'Carrossel contínuo'], ['story', 'Stories'], ['video', 'Títulos para vídeo'], ['capa', 'Capas e ícones'], ['cardapio', 'Cardápio de evento'], ['pdf', 'Material em PDF'], ['slide', 'Apresentação']];

  var POST = [
    // papel rasgado e símbolo gigante
    ['chave', 'e', 'Papel e brasa', 'Foto rasgada e símbolo', '', 'Sol&\nFamília&\nAmigos&\nCarne', ''],
    ['papel', 'k', 'Papel e brasa', 'Capa de menu', 'Data especial', 'Menu de *festa*', 'Arraste para ver o menu'],
    ['lockup', 'e', 'Papel e brasa', 'Foto com assinatura', 'Almoço', 'Executivo', 'Ter a sex  |  00h às 00h'],
    ['nomeprato', 'e', 'Papel e brasa', 'Nome na etiqueta', '', 'Nome do produto', 'O que ele tem, em uma linha.'],
    ['recado', 'e', 'Papel e brasa', 'Recado sobre a foto', '', 'Não deixe para a última hora', 'Reserve pelo link da bio'],
    ['encontro', 'e', 'Papel e brasa', 'Encontro de duas pessoas', '00 de mês', 'Noite a *quatro mãos*', 'Nome de um  +  Nome do outro'],
    ['simbologigante', 'e', 'Papel e brasa', 'Símbolo gigante', 'É hoje', 'O fogo já está *aceso*', 'Uma frase curta.'],
    ['simbologigante', 'm', 'Papel e brasa', 'Símbolo gigante, cor da marca', 'Hoje', 'Nos vemos à *mesa*', 'Reserve por mensagem.'],
    ['simbologigante', 'k', 'Papel e brasa', 'Símbolo gigante, papel', 'Aviso', 'Novo *horário*', 'Conte o que muda.'],
    ['fotorasgo', 'e', 'Papel e brasa', 'Foto rasgada em cima', 'Novidade', 'Nome do *produto*', 'Uma linha que dê vontade.'],
    ['fotorasgo', 'k', 'Papel e brasa', 'Foto rasgada, papel', 'Feito aqui', 'Do *nosso* jeito', 'Conte o detalhe que faz diferença.'],
    ['papel', 'e', 'Papel e brasa', 'Capa escura', 'Agenda', 'O que vem *aí*', 'Arraste para ver'],
    ['cardapiopapel', 'k', 'Papel e brasa', 'Menu no papel', 'R$ 00 por pessoa', 'Menu da *noite*', '', { r: 1, c: '# Entrada\nNome do prato | o que vem nele\n# Principal\nNome do prato | o que vem nele\nNome do prato | o que vem nele\n# Sobremesa\nNome do doce | o que vem nele' }],
    ['precofoto', 'e', 'Foto e letra', 'Prato, descrição e preço', '', 'Nome do prato', 'O que vem nele, em uma linha.', { n: '00' }],
    ['marcatexto', 'e', 'Foto e letra', 'Nome marcado sobre a foto', '', 'Nome do prato', 'Do jeito da casa'],
    ['eventopreco', 'e', 'Foto e letra', 'Evento com preço', '', 'Noite aberta', 'Com *música* ao vivo *00/00*', { n: 'R$ 00' }],
    ['duvidacapa', 'e', 'Foto e letra', 'Frase leve com negrito', '', '5 principais *dúvidas* sobre a *casa*', ''],
    ['duvida', 'm', 'Foto e letra', 'Pergunta com foto à esquerda', '', 'Tem opção *sem carne?*', 'Responda aqui em duas ou três linhas.'],
    ['duvidaesq', 'm', 'Foto e letra', 'Pergunta com foto à direita', '', 'Como funciona o *acesso?*', 'Responda aqui em duas ou três linhas.'],
    ['cena', 'e', 'Foto e letra', 'Duas frases na foto', 'Data ou *tema*', '', '', { l: ['Não deixe para amanhã', 'o que dá para viver hoje'] }],
    ['anotado', 'e', 'Foto e letra', 'Foto com anotações', 'Dia *especial*', '', '', { b: '00.00', l: ['Primeira nota', 'Segunda nota', 'Terceira nota', 'Quarta nota'] }],
    ['trio', 'e', 'Foto e letra', 'Três pratos redondos', 'O que pedir na sua', 'Primeira vez', '', { l: ['Entrada', 'Principal', 'Sobremesa'] }],
    ['experiencia', 'e', 'Foto e letra', 'A experiência, em tópicos', 'Nome do *evento* | 00.00', 'A experiência', '', { l: ['Jantar a 4 mãos', '00 etapas', 'Harmonização guiada', 'Cozinha na brasa'] }],
    ['convidado', 'e', 'Foto e letra', 'Apresentar uma pessoa', 'Nome do *evento* | 00.00', 'Nome do *convidado*', 'Conte quem é, o que faz e o que traz para a noite, em quatro ou cinco linhas.'],
    ['blocobaixo', 'm', 'Foto e letra', 'Foto rasgada e bloco de cor', '', '*Nesta data,* venha ter uma experiência de verdade.', '{arroba}'],
    ['itens', 'k', 'Foto e letra', 'Menu em linhas', 'Nome da *data* | 0000', 'Pista fria', '*Em formato de ilha,* à vontade a noite toda', { n: 'Livre', b: 'Menu *02/07*', l: ['Primeiro item', 'Segundo item', 'Terceiro item', 'Quarto item', 'Quinto item', 'Sexto item', 'Sétimo item', 'Oitavo item'] }],
    ['cardapiorustico', 'e', 'Foto e letra', 'Cardápio escuro com preços', 'Executivo | *Ter a sex* | 00h às 00h', 'Da brasa', '', { r: 1, c: 'Nome do prato. | O que vem nele, em uma ou duas linhas. | 00\nNome do prato. | O que vem nele, em uma ou duas linhas. | 00\nNome do prato. | O que vem nele, em uma ou duas linhas. | 00\nNome do prato. | O que vem nele, em uma ou duas linhas. | 00' }],
    // só texto
    ['manifesto', 'e', 'Só texto', 'Frase forte', 'Sem pressa', 'O que é *bom* leva tempo', 'Uma frase curta, que a pessoa lê em dois segundos.'],
    ['manifesto', 'm', 'Só texto', 'Frase na cor da marca', '{nome}', 'Hoje é dia de fazer *diferente*', ''],
    ['centro', 'e', 'Só texto', 'Anúncio central', 'Novidade', 'Tem coisa *nova* chegando', 'Fique de olho nos próximos dias.'],
    ['centro', 'c', 'Só texto', 'Comunicado', 'Comunicado', 'Mudamos o nosso *horário*', 'Confira os novos horários na descrição.'],
    ['regua', 'c', 'Só texto', 'Texto com régua', 'Nossa história', 'Tudo começou com uma *ideia* simples', '', { c: 'Conte aqui, em três ou quatro linhas, de onde a marca veio e por que ela existe.' }],
    ['regua', 'e', 'Só texto', 'Explicação', 'Você sabia?', 'Existe um *motivo* para isso', '', { c: 'Explique um detalhe do seu trabalho que quase ninguém conhece.' }],
    ['numero', 'e', 'Só texto', 'Número grande', '', 'motivos para vir hoje', 'Escolha um número e conte o que ele quer dizer.', { n: '3' }],
    ['numero', 'm', 'Só texto', 'Marco', '', 'anos com vocês', 'Obrigado a quem fez parte de cada um.', { n: '00' }],
    ['citacao', 'e', 'Só texto', 'Depoimento', '', 'Escreva aqui o que o cliente falou, com as palavras dele.', '', { a: 'Primeiro nome do cliente' }],
    ['citacao', 'c', 'Só texto', 'Avaliação', '', 'Cole aqui uma avaliação que você recebeu.', '', { a: 'Avaliação no Google' }],
    ['lista', 'e', 'Só texto', 'Três passos', 'Como funciona', 'Em *três* passos', '', { l: ['Escolha o dia', 'Mande a mensagem', 'Receba a confirmação'] }],
    ['lista', 'c', 'Só texto', 'Lista de dicas', 'Salve este post', 'Cinco *dicas* rápidas', '', { l: ['Primeira dica', 'Segunda dica', 'Terceira dica', 'Quarta dica', 'Quinta dica'] }],
    ['pergunta', 'e', 'Só texto', 'Pergunta e resposta', '', 'Preciso reservar?', '', { c: 'Responda em duas linhas. Se couber, diga onde a pessoa encontra mais detalhes.' }],
    ['pergunta', 'c', 'Só texto', 'Mito ou verdade', '', 'Mito ou verdade?', '', { c: 'Escreva a afirmação e conte a resposta na legenda.' }],
    ['finovazio', 'k', 'Só texto', 'Anúncio no papel', 'Hoje', 'Uma noite *especial*', 'Esperamos você.', { x: 1 }],
    ['finovazio', 'e', 'Só texto', 'Últimos lugares', 'Reservas', 'Poucos *lugares*', 'Ainda é possível reservar.'],
    ['cartaz', 'e', 'Só texto', 'Cartaz', '', 'Noite *especial*', '00 de mês, às 20h'],
    ['cartaz', 'c', 'Só texto', 'Cartaz claro', '', 'Vagas *abertas*', 'Mande seu currículo até 00/00.'],
    ['dividido', 'e', 'Só texto', 'Dividido com ícone', 'Novidade', 'Agora também no *almoço*', '', { c: 'Conte os dias, os horários e o que muda.', ic: 'sol' }],
    ['dividido', 'c', 'Só texto', 'Aviso com ícone', 'Aviso', 'Estamos de *endereço* novo', '', { c: '{endereco}', ic: 'pino' }],
    ['icone', 'e', 'Só texto', 'Ícone grande', '', 'Feito no *fogo*', 'Simples, direto e bem feito.', { ic: 'fogo' }],
    ['icone', 'm', 'Só texto', 'Obrigado', '', 'Obrigado por hoje', 'Foi bom demais receber vocês.', { ic: 'coracao' }],
    ['gigante', 'e', 'Só texto', 'Palavra gigante', '{nome}', 'Bora?', 'Chame quem você quer ver hoje.'],
    ['gigante', 'c', 'Só texto', 'Sexta', 'Fim de semana', 'Sexta', 'A semana acabou. O resto a gente resolve.'],
    ['horario', 'e', 'Só texto', 'Horários da semana', '', 'Nossos horários', '', { l: ['Segunda | Fechado', 'Terça a quinta | 00h às 00h', 'Sexta e sábado | 00h às 00h', 'Domingo | 00h às 00h'] }],
    ['horario', 'c', 'Só texto', 'Horário de feriado', '', 'No feriado', '', { ic: 'data', l: ['Véspera | 00h às 00h', 'Feriado | Fechado', 'Dia seguinte | Normal'] }],
    ['finolista', 'k', 'Só texto', 'Lista no papel', 'Carta', 'Título da *lista*', '', { x: 1, l: ['Primeiro item | 00', 'Segundo item | 00', 'Terceiro item | 00', 'Quarto item | 00'] }],
    ['selo', 'c', 'Só texto', 'Selo de aprovação', 'Feito aqui', 'Receita da casa', 'Do nosso jeito, do começo ao fim.'],
    ['finoconvite', 'k', 'Só texto', 'Convite no papel', 'Você está convidado', 'Um *presente* da casa', 'Explique em uma ou duas linhas.', { x: 1 }],
    ['finoconvite', 'e', 'Só texto', 'Aniversariantes do mês', 'Aniversário', 'Este mês é *seu*', 'Celebre com a gente. Reserve por mensagem.', { a: 'Mês de 0000' }],
    ['colunas', 'e', 'Só texto', 'Comparação', '', 'Qual é o *seu*?', '', { l: ['Opção 1 | Descreva a primeira em poucas palavras.', 'Opção 2 | Descreva a segunda em poucas palavras.'] }],
    ['dia', 'e', 'Só texto', 'Data de evento', '20h', 'Nome do *evento*', 'Conte o que vai ter e como participar.'],
    ['dia', 'c', 'Só texto', 'Data de evento, claro', '19h', 'Anote na *agenda*', 'Diga o que acontece nesse dia.'],
    ['balao', 'e', 'Só texto', 'Conversa', 'Pergunta de sempre', 'A resposta é *sim*', '', { l: ['Oi! Vocês abrem hoje?', 'Abrimos sim. Vem!'] }],
    ['convite', 'e', 'Só texto', 'Convite', 'Você está convidado', 'Noite de *inauguração*', 'Confirme presença por mensagem.'],
    ['finofrase', 'k', 'Só texto', 'Frase no papel', '', 'Do nosso jeito, com *tempo* e fogo.', '', { x: 1, a: 'Uma linha de apoio' }],
    ['finodata', 'k', 'Só texto', 'Data no papel', 'Nome do *evento*', 'Título da *noite*', 'Às 00h. Reserve por mensagem.', { x: 1 }],
    // com foto
    ['fototopo', 'e', 'Com foto', 'Foto em cima', 'Novidade', 'Nome do *produto*', 'Uma linha que dê vontade.'],
    ['fototopo', 'c', 'Com foto', 'Foto em cima, claro', 'Recém-chegado', 'Olha o que *chegou*', 'Conte o detalhe que faz diferença.'],
    ['fotocheia', 'e', 'Com foto', 'Foto inteira', '{nome}', 'Uma foto que fala *sozinha*', 'Poucas palavras embaixo.'],
    ['fotocheia', 'm', 'Com foto', 'Foto com degradê da marca', 'Hoje', 'Vem ver de perto', 'Estamos esperando você.'],
    ['fotomoldura', 'e', 'Com foto', 'Foto com moldura', '', 'Detalhe que faz *diferença*', 'Explique o que aparece na foto.'],
    ['fotomoldura', 'c', 'Com foto', 'Moldura clara', '', 'Feito *à mão*', 'Conte quem faz e como faz.'],
    ['fotolado', 'e', 'Com foto', 'Texto ao lado', 'Conheça', 'O *lugar*', '', { c: 'Um parágrafo curto sobre o espaço, a mesa ou a vista.' }],
    ['fotolado', 'c', 'Com foto', 'Quem faz', 'Equipe', 'Quem está por *trás*', '', { c: 'Apresente a pessoa: nome, o que faz e há quanto tempo.' }],
    ['fotocirculo', 'e', 'Com foto', 'Foto redonda', '', 'Prazer, *equipe*', 'Quem cuida de tudo para você.'],
    ['fotocirculo', 'm', 'Com foto', 'Parabéns', '', 'Feliz aniversário!', 'Escreva o nome de quem faz aniversário.'],
    ['duasfotos', 'e', 'Com foto', 'Duas fotos', '', 'Do *começo* ao fim', 'Uma foto do preparo, outra do resultado.'],
    ['duasfotos', 'c', 'Com foto', 'Duas fotos, claro', '', 'Qual você *escolhe*?', 'Responda nos comentários.'],
    ['tresfotos', 'e', 'Com foto', 'Mosaico de três', 'Aconteceu', 'Como foi a *noite*', ''],
    ['tresfotos', 'c', 'Com foto', 'Três destaques', 'Os mais pedidos', 'O *trio* da casa', ''],
    ['polaroid', 'e', 'Com foto', 'Polaroid', '', 'Guardado na *memória*', 'Marque quem estava com você.'],
    ['polaroid', 'm', 'Com foto', 'Polaroid na cor da marca', '', 'Obrigado pela visita', 'Mande a sua foto para a gente.'],
    ['finofoto', 'e', 'Com foto', 'Título ao centro', 'Hoje', 'Nome do *evento*', 'Conte o horário e o lugar.'],
    ['finotopo', 'e', 'Com foto', 'Título no alto', 'Novidade', 'Nome do *prato*', 'Uma linha sobre ele.'],
    ['quatro', 'e', 'Com foto', 'Quatro fotos', '', 'Quatro *motivos*', 'Arraste e veja'],
    ['quatro', 'c', 'Com foto', 'Quatro fotos, claro', '', 'Escolha o *seu*', 'Conte nos comentários'],
    ['arco', 'e', 'Com foto', 'Foto em arco', '', 'Um *cantinho* seu', 'Reserve com antecedência.'],
    ['arco', 'c', 'Com foto', 'Arco claro', '', 'Simples e *bonito*', 'Uma linha de apoio.'],
    ['filme', 'e', 'Com foto', 'Tira de filme', 'Bastidores', 'Antes de *abrir*', 'Três momentos do nosso dia.'],
    ['jornal', 'c', 'Com foto', 'Jornal', 'Edição de hoje', 'Notícia *boa* se espalha', '', { c: 'Escreva como uma notícia: o que aconteceu, onde, quando e por que importa para quem lê.' }],
    ['fotocanto', 'e', 'Com foto', 'Título grande e foto', 'Dia 00', 'Tudo *pronto*', 'Só falta você.'],
    ['fotocitacao', 'e', 'Com foto', 'Frase sobre a foto', '', 'Uma frase de quem esteve aqui.', '', { a: 'Primeiro nome do cliente' }],
    ['antesdepois', 'e', 'Com foto', 'Antes e depois', '', 'Antes e *depois*', '', { l: ['Antes', 'Depois'] }],
    ['fotobloco', 'e', 'Com foto', 'Bloco sobre a foto', 'Agenda', 'Nome do *evento*', '00 de mês, às 20h. Reserve por mensagem.'],
    ['fotobloco', 'c', 'Com foto', 'Bloco claro', 'Dica', 'Aproveite *melhor*', 'Uma dica curta e útil.'],
    ['finojanela', 'e', 'Com foto', 'Prato em janela', 'Sugestão', 'Nome do *prato*', 'O que vem nele, em uma linha.', { r: 1 }],
    ['finojanela', 'k', 'Com foto', 'Prato em janela, papel', 'Sugestão', 'Nome do *prato*', 'O que vem nele, em uma linha.', { r: 1, x: 1 }],
    ['finoduo', 'e', 'Com foto', 'Prato e vinho', 'Harmonização', 'Prato e *vinho*', 'Nome do prato com nome do vinho', { r: 1 }],
    ['fotocardapio', 'e', 'Com foto', 'Cardápio com foto', '', 'Para *compartilhar*', '', { r: 1, c: 'Nome do prato | o que vem nele | R$ 00\nNome do prato | o que vem nele | R$ 00\nNome do prato | o que vem nele | R$ 00\nNome do prato | o que vem nele | R$ 00' }],
    ['fotocardapio', 'c', 'Com foto', 'Menu do almoço', '', 'Almoço de *hoje*', '', { r: 1, c: '# Entrada\nNome | R$ 00\n# Principal\nNome | acompanhamento | R$ 00\n# Sobremesa\nNome | R$ 00' }],
    ['finolado', 'e', 'Com foto', 'Corte em detalhe', 'O corte', 'Nome do *corte*', 'De onde vem, como é preparado e o que combina com ele.', { r: 1 }],
    // cara nova: foto quente, carvão e papel, letra fina e símbolo pequeno
    ['zprato', 'e', 'Cara nova', 'Prato na foto inteira', '', 'Nome do prato.', 'o que vem nele, em uma ou duas linhas.', { n: '00', fmt: 'retrato' }],
    ['zmenu', 'e', 'Cara nova', 'Menu no carvão', '', 'Nome da parte\ndo menu.', '', { fmt: 'retrato', a: 'Menu  |  dias  |  00h às 00h', l: ['Nome do prato | O que vem nele, em uma ou duas linhas curtas. | 00', 'Nome do prato | O que vem nele, em uma ou duas linhas curtas. | 00', 'Nome do prato | O que vem nele, em uma ou duas linhas curtas. | 00', 'Nome do prato | O que vem nele, em uma ou duas linhas curtas. | 00'] }],
    ['zcapa', 'e', 'Cara nova', 'Capa com assinatura', 'Linha de cima', 'Nome', 'Dias  |  00h às 00h', { fmt: 'retrato' }],
    ['zduvidacapa', 'e', 'Cara nova', 'Capa de dúvidas', '', '5 principais *dúvidas* sobre a *casa.*', '', { fmt: 'retrato' }],
    ['zduvida', 'm', 'Cara nova', 'Dúvida, foto à esquerda', '', 'Tem opção *sem carne?*', 'Responda aqui em duas ou três linhas curtas.', { fmt: 'retrato' }],
    ['zduvidaprato', 'm', 'Cara nova', 'Dúvida com o prato', '', 'Tem opção *sem carne?*', 'Responda aqui em duas ou três linhas curtas.', { fmt: 'retrato' }],
    ['zduvidaesq', 'm', 'Cara nova', 'Dúvida, foto à direita', '', 'Como funciona o *acesso?*', 'Responda aqui em duas ou três linhas curtas.', { fmt: 'retrato' }],
    ['zevento', 'e', 'Cara nova', 'Evento com foto recortada', '', 'Nome da noite', '', { fmt: 'retrato', a: '00 de mês  |  00h' }],
    ['zprograma', 'e', 'Cara nova', 'Programa da noite', '', 'O que te espera', '', { fmt: 'retrato', l: ['Primeiro momento', 'Segundo momento', 'Terceiro momento', 'Quarto momento', 'Quinto momento', 'Sexto momento'] }],
    ['ztres', 'e', 'Cara nova', 'Três etapas', 'Linha de cima', 'Três etapas', '', { fmt: 'retrato', l: ['Entrada', 'Principal', 'Sobremesa'] }],
    ['zpapelcapa', 'k', 'Cara nova', 'Menu de festa, capa', 'Data 0000', 'Menu de\nfesta', 'Arraste para ver o menu', { fmt: 'post' }],
    ['zpapelitens', 'k', 'Cara nova', 'Menu de festa, itens', '', 'Nome da parte', '*Em formato de ilha*, à vontade', { fmt: 'post', l: ['Nome do prato', 'Nome do prato com o acompanhamento', 'Nome do prato', 'Nome do prato com o molho da casa', 'Nome do prato', 'Nome do prato', 'Nome do prato com o acompanhamento', 'Nome do prato', 'Nome do prato'] }],
    ['zfrase', 'e', 'Cara nova', 'Frase sobre a foto', '', 'Primeira frase curta.\nSegunda frase curta.', '', { fmt: 'retrato' }],
    ['zpreco', 'e', 'Cara nova', 'Noite com preço', '', 'Noite aberta', 'Com *música* ao vivo, *00/00*', { fmt: 'retrato', n: 'R$ 00' }],
    ['zbloco', 'm', 'Cara nova', 'Foto e bloco de cor', '', 'Uma frase calma, com a parte que importa *em negrito.*', '', { fmt: 'retrato' }]
  ];

  var STORY = [
    ['recado', 'e', 'Papel e brasa', 'Recado sobre a foto', '', 'Não deixe para a última hora', 'Reserve pelo link da bio'],
    ['chave', 'e', 'Papel e brasa', 'Foto rasgada e símbolo', '', 'Sol&\nFamília&\nAmigos&\nCarne', ''],
    ['papel', 'k', 'Papel e brasa', 'Capa de menu', 'Data especial', 'Menu de *festa*', 'Reserve por mensagem'],
    ['lockup', 'e', 'Papel e brasa', 'Foto com assinatura', 'Almoço', 'Executivo', 'Ter a sex  |  00h às 00h'],
    ['nomeprato', 'e', 'Papel e brasa', 'Nome na etiqueta', '', 'Nome do produto', 'O que ele tem, em uma linha.'],
    ['encontro', 'e', 'Papel e brasa', 'Encontro de duas pessoas', '00 de mês', 'Noite a *quatro mãos*', 'Nome de um  +  Nome do outro'],
    ['simbologigante', 'e', 'Papel e brasa', 'Aberto, símbolo gigante', 'Hoje', 'Estamos *abertos*', 'Das 00h às 00h'],
    ['simbologigante', 'k', 'Papel e brasa', 'Fechado, símbolo gigante', 'Hoje', 'Estamos *fechados*', 'Voltamos amanhã, às 00h'],
    ['fotorasgo', 'e', 'Papel e brasa', 'Foto rasgada em cima', 'Hoje', 'Nome do *produto*', 'Uma linha que dê vontade.'],
    ['cardapiopapel', 'k', 'Papel e brasa', 'Menu no papel', 'R$ 00 por pessoa', 'Menu da *noite*', '', { r: 1, c: '# Entrada\nNome do prato | o que vem nele\n# Principal\nNome do prato | o que vem nele\nNome do prato | o que vem nele\n# Sobremesa\nNome do doce | o que vem nele' }],
    ['precofoto', 'e', 'Foto e letra', 'Prato, descrição e preço', '', 'Nome do prato', 'O que vem nele, em uma linha.', { n: '00' }],
    ['marcatexto', 'e', 'Foto e letra', 'Nome marcado sobre a foto', '', 'Nome do prato', 'Do jeito da casa'],
    ['eventopreco', 'e', 'Foto e letra', 'Evento com preço', '', 'Noite aberta', 'Com *música* ao vivo *00/00*', { n: 'R$ 00' }],
    ['duvidacapa', 'e', 'Foto e letra', 'Frase leve com negrito', '', '5 principais *dúvidas* sobre a *casa*', ''],
    ['cena', 'e', 'Foto e letra', 'Duas frases na foto', 'Data ou *tema*', '', '', { l: ['Não deixe para amanhã', 'o que dá para viver hoje'] }],
    ['anotado', 'e', 'Foto e letra', 'Foto com anotações', 'Dia *especial*', '', '', { b: '00.00', l: ['Primeira nota', 'Segunda nota', 'Terceira nota', 'Quarta nota'] }],
    ['trio', 'e', 'Foto e letra', 'Três pratos redondos', 'O que pedir na sua', 'Primeira vez', '', { l: ['Entrada', 'Principal', 'Sobremesa'] }],
    ['experiencia', 'e', 'Foto e letra', 'A experiência, em tópicos', 'Nome do *evento* | 00.00', 'A experiência', '', { l: ['Jantar a 4 mãos', '00 etapas', 'Harmonização guiada', 'Cozinha na brasa'] }],
    ['convidado', 'e', 'Foto e letra', 'Apresentar uma pessoa', 'Nome do *evento* | 00.00', 'Nome do *convidado*', 'Conte quem é, o que faz e o que traz para a noite, em quatro ou cinco linhas.'],
    ['blocobaixo', 'm', 'Foto e letra', 'Foto rasgada e bloco de cor', '', '*Nesta data,* venha ter uma experiência de verdade.', '{arroba}'],
    ['itens', 'k', 'Foto e letra', 'Menu em linhas', 'Nome da *data* | 0000', 'Pista fria', '*Em formato de ilha,* à vontade a noite toda', { n: 'Livre', b: 'Menu *02/07*', l: ['Primeiro item', 'Segundo item', 'Terceiro item', 'Quarto item', 'Quinto item', 'Sexto item', 'Sétimo item', 'Oitavo item'] }],
    ['cardapiorustico', 'e', 'Foto e letra', 'Cardápio escuro com preços', 'Executivo | *Ter a sex* | 00h às 00h', 'Da brasa', '', { r: 1, c: 'Nome do prato. | O que vem nele, em uma ou duas linhas. | 00\nNome do prato. | O que vem nele, em uma ou duas linhas. | 00\nNome do prato. | O que vem nele, em uma ou duas linhas. | 00\nNome do prato. | O que vem nele, em uma ou duas linhas. | 00' }],
    ['finofoto', 'e', 'Aberto e fechado', 'Aberto, sobre a foto', 'Hoje', 'Estamos *abertos*', 'Das 00h às 00h'],
    ['finovazio', 'e', 'Aberto e fechado', 'Aberto, discreto', 'Hoje', 'Boa *noite*', 'A casa abre às 00h.'],
    ['finovazio', 'k', 'Aberto e fechado', 'Fechado, papel', 'Hoje', 'Estamos *fechados*', 'Voltamos amanhã, às 00h.', { x: 1 }],
    ['finovazio', 'e', 'Aberto e fechado', 'Casa cheia', 'Hoje', 'Casa *cheia*', 'Obrigado a quem veio. Reserve para os próximos dias.', { f: 1 }],
    ['finojanela', 'e', 'Aberto e fechado', 'Portas abertas', 'Das 00h às 00h', 'A mesa está *posta*', '{endereco}'],
    ['finolista', 'e', 'Aberto e fechado', 'Horários da semana', 'Funcionamento', 'Horários', '', { l: ['Segunda | Fechado', 'Terça a quinta | 00h às 00h', 'Sexta e sábado | 00h às 00h', 'Domingo | 00h às 00h'] }],
    ['finolista', 'k', 'Aberto e fechado', 'Horários do feriado', 'Nome do *feriado*', 'No feriado', '', { x: 1, l: ['Véspera | 00h às 00h', 'Feriado | Fechado', 'Dia seguinte | Normal'] }],
    ['finotopo', 'e', 'Aberto e fechado', 'Fogo aceso', 'Hoje', 'O fogo já está *aceso*', 'Abrimos às 00h.', { r: 1 }],
    ['finovazio', 'e', 'Aberto e fechado', 'Fechado para evento', 'Hoje', 'Evento *privado*', 'Amanhã voltamos ao horário normal.'],
    ['finoduo', 'e', 'Aberto e fechado', 'Almoço e jantar', 'Hoje', 'Almoço e *jantar*', 'Das 00h às 00h  |  das 00h às 00h'],
    ['finovazio', 'e', 'Avisos', 'Aviso', 'Aviso', 'Escreva o seu *aviso*', 'Uma linha para explicar.'],
    ['finovazio', 'k', 'Avisos', 'Aviso no papel', 'Importante', 'Mudança de *horário*', 'A partir de 00 de mês.', { x: 1 }],
    ['finofrase', 'e', 'Avisos', 'Recado em texto', '', 'Escreva aqui um recado curto, com *uma parte* em negrito.', '', { a: 'Um recado da casa' }],
    ['finolado', 'e', 'Avisos', 'Novo endereço', 'Mudamos', 'Novo *endereço*', '{endereco}'],
    ['finolista', 'e', 'Avisos', 'Como chegar', 'Como chegar', 'Venha *até nós*', '', { l: ['Primeira referência', 'Segunda referência', 'Onde estacionar'] }],
    ['finofoto', 'e', 'Avisos', 'Novidade', 'Novidade', 'Algo *novo* na casa', 'Conte em uma linha.'],
    ['finovazio', 'e', 'Avisos', 'Vaga na equipe', 'Equipe', 'Venha trabalhar *conosco*', 'Envie o seu currículo por mensagem.', { f: 1 }],
    ['finoconvite', 'k', 'Avisos', 'Comunicado', 'Comunicado', 'Título do *comunicado*', 'Explique em uma ou duas linhas.', { x: 1, a: 'A partir de 00 de mês' }],
    ['finofoto', 'e', 'Pratos e bebidas', 'Prato do dia', 'Prato do dia', 'Nome do *prato*', 'O que vem nele, em uma linha.', { r: 1 }],
    ['finotopo', 'e', 'Pratos e bebidas', 'Prato, texto no alto', 'Da brasa', 'Nome do *prato*', 'O que vem nele, em uma linha.', { r: 1 }],
    ['finojanela', 'e', 'Pratos e bebidas', 'Prato em janela', 'Sugestão', 'Nome do *prato*', 'O que vem nele, em uma linha.', { r: 1 }],
    ['finojanela', 'k', 'Pratos e bebidas', 'Prato em janela, papel', 'Sugestão', 'Nome do *prato*', 'O que vem nele, em uma linha.', { r: 1, x: 1 }],
    ['finolado', 'e', 'Pratos e bebidas', 'Prato ao lado', 'Em detalhe', 'Nome do *prato*', 'Conte a origem do corte, o ponto e o tempo de fogo.', { r: 1 }],
    ['finolado', 'k', 'Pratos e bebidas', 'Corte em detalhe', 'O corte', 'Nome do *corte*', 'De onde vem, como é preparado e o que combina com ele.', { r: 1 }],
    ['finoduo', 'e', 'Pratos e bebidas', 'Entrada e principal', 'Para começar e seguir', 'Dois *tempos*', 'Nome da entrada e nome do principal', { r: 1 }],
    ['finoduo', 'k', 'Pratos e bebidas', 'Prato e vinho', 'Harmonização', 'Prato e *vinho*', 'Nome do prato com nome do vinho', { r: 1 }],
    ['finolista', 'e', 'Pratos e bebidas', 'Carta de vinhos', 'Carta', 'Vinhos', '', { r: 1, l: ['Nome do vinho | 00', 'Nome do vinho | 00', 'Nome do vinho | 00', 'Nome do vinho | 00', 'Nome do vinho | 00'] }],
    ['finolista', 'k', 'Pratos e bebidas', 'Carta de drinks', 'Carta', 'Drinks', '', { r: 1, x: 1, l: ['Nome do drink | 00', 'Nome do drink | 00', 'Nome do drink | 00', 'Nome do drink | 00'] }],
    ['finolista', 'e', 'Pratos e bebidas', 'Sobremesas, com foto', 'Para fechar', 'Sobremesas', '', { r: 1, f: 1, l: ['Nome do doce | 00', 'Nome do doce | 00', 'Nome do doce | 00'] }],
    ['cardapiopapel', 'e', 'Pratos e bebidas', 'Menu do almoço', 'Ter a sex', 'Almoço *executivo*', '', { r: 1, c: '# Entrada\nNome do prato | o que vem nele\n# Principal\nNome do prato | o que vem nele\n# Sobremesa\nNome do doce | o que vem nele' }],
    ['cardapiorustico', 'k', 'Pratos e bebidas', 'Menu com preços, papel', '00h às 00h', 'Menu da *casa*', '', { r: 1, c: 'Nome do prato | O que vem nele, em uma linha. | 00\nNome do prato | O que vem nele, em uma linha. | 00\nNome do prato | O que vem nele, em uma linha. | 00' }],
    ['finofrase', 'e', 'Pratos e bebidas', 'O modo de fazer', '', 'Horas de fogo baixo, *sal* e paciência.', '', { r: 1, f: 1, a: 'Nome do prato' }],
    ['finovazio', 'e', 'Pratos e bebidas', 'Escolha do chef', 'Escolha do chef', 'Nome do *prato*', 'Hoje, enquanto houver.', { r: 1, f: 1 }],
    ['finofoto', 'e', 'Reservas', 'Reserve sua mesa', 'Reservas', 'A sua *mesa*', 'Reserve pelo link da bio.'],
    ['finojanela', 'e', 'Reservas', 'O salão', 'Reservas', 'Um lugar para *vocês*', 'Reserve pelo link da bio.'],
    ['finovazio', 'k', 'Reservas', 'Reserva, papel', 'Reservas', 'Guarde o seu *lugar*', 'Escreva com dia, hora e número de pessoas.', { x: 1 }],
    ['finovazio', 'e', 'Reservas', 'Últimas mesas', 'Hoje', 'Poucas *mesas*', 'Ainda é possível reservar.', { f: 1 }],
    ['finoconvite', 'e', 'Reservas', 'Jantar a dois', 'Reservas', 'Jantar a *dois*', 'Conte se for uma data especial.'],
    ['finolado', 'e', 'Reservas', 'Grupos', 'Grupos', 'Mesa para *muitos*', 'Acima de 00 pessoas, montamos o menu com você.'],
    ['finolista', 'e', 'Reservas', 'Como reservar', 'Reservas', 'Como *reservar*', '', { l: ['Escolha o dia e o horário', 'Envie uma mensagem', 'Receba a confirmação'] }],
    ['finolista', 'k', 'Reservas', 'Antes de vir', 'Reservas', 'Antes de *vir*', '', { x: 1, l: ['Tolerância | 00 min', 'Grupos | até 00', 'Crianças | bem-vindas'] }],
    ['finofigura', 'e', 'Reservas', 'Reserva, espaço para o link', 'Reservas', 'Reserve a sua *mesa*', '', { f: 1 }],
    ['finofigura', 'e', 'Interação', 'Espaço para enquete', 'Queremos saber', 'Escreva a *pergunta*', ''],
    ['finofigura', 'k', 'Interação', 'Espaço para enquete, papel', 'Queremos saber', 'Escreva a *pergunta*', '', { x: 1 }],
    ['finofigura', 'e', 'Interação', 'Enquete sobre a foto', 'O ponto da carne', 'Como você *prefere?*', '', { r: 1, f: 1 }],
    ['finofigura', 'e', 'Interação', 'Caixa de perguntas', 'Pergunte à casa', 'O que você quer *saber?*', 'Respondemos por aqui.', { f: 1 }],
    ['finofigura', 'e', 'Interação', 'Música do dia', 'No salão', 'O som de *hoje*', ''],
    ['finofigura', 'k', 'Interação', 'Teste', 'Você sabia?', 'Qual é a *resposta?*', '', { x: 1 }],
    ['finodupla', 'e', 'Interação', 'Este ou aquele', 'Qual você escolhe?', '', '', { l: ['Este', 'Aquele'] }],
    ['finofrase', 'e', 'Interação', 'Curiosidade', '', 'Quase ninguém *sabe* disso: conte aqui um detalhe da casa.', '', { a: 'Você sabia?' }],
    ['duvida', 'e', 'Interação', 'Pergunta e resposta', '', 'Escreva a *pergunta*', 'Responda em duas ou três linhas.'],
    ['finodata', 'e', 'Eventos', 'Salve a data', 'Nome do *evento*', 'Título da *noite*', 'Às 00h. Reservas pelo link da bio.'],
    ['finodata', 'e', 'Eventos', 'Data sobre a foto', 'Nome do *evento*', 'Título da *noite*', 'Às 00h. Reservas pelo link da bio.', { f: 1 }],
    ['finodata', 'k', 'Eventos', 'Data no papel', 'Nome do *evento*', 'Título da *noite*', 'Às 00h. Reservas pelo link da bio.', { x: 1 }],
    ['finoconvite', 'k', 'Eventos', 'Convite', 'Você está convidado', 'Noite *especial*', 'Confirme a presença por mensagem.', { x: 1 }],
    ['finoconvite', 'e', 'Eventos', 'Convite escuro', 'Você está convidado', 'Noite *especial*', 'Confirme a presença por mensagem.'],
    ['finofoto', 'e', 'Eventos', 'Evento com foto', '00 de mês | 00h', 'Nome do *evento*', 'Uma linha sobre a noite.'],
    ['finotopo', 'e', 'Eventos', 'Música ao vivo', '00 de mês | 00h', 'Música ao *vivo*', 'Nome de quem toca.'],
    ['finolado', 'e', 'Eventos', 'Quem vem', 'Quem vem', 'Nome do *convidado*', 'Conte quem é, em duas ou três linhas.'],
    ['finodata', 'e', 'Eventos', 'Faltam dias', 'Faltam', 'Nome do *evento*', 'Prepare a agenda.', { n: '3', a: 'dias' }],
    ['finovazio', 'e', 'Eventos', 'É hoje', '00h', 'É *hoje*', 'Nome do evento.', { f: 1 }],
    ['finolista', 'e', 'Eventos', 'Programação', '00 de mês', 'Programação', '', { l: ['Chegada | 00h', 'Jantar | 00h', 'Música | 00h', 'Encerramento | 00h'] }],
    ['finojanela', 'e', 'Eventos', 'Como foi', 'Ontem', 'Como *foi*', 'Obrigado a quem esteve com a gente.'],
    ['finofoto', 'e', 'Casa e equipe', 'Bastidores', 'Bastidores', 'Antes de *abrir*', 'O preparo de cada dia.'],
    ['finolado', 'e', 'Casa e equipe', 'Quem faz', 'Quem faz', 'Nome da *pessoa*', 'O que faz, há quanto tempo e do que mais gosta.'],
    ['finolado', 'k', 'Casa e equipe', 'Quem faz, papel', 'Quem faz', 'Nome da *pessoa*', 'O que faz, há quanto tempo e do que mais gosta.'],
    ['finoduo', 'e', 'Casa e equipe', 'Dois momentos', 'Na cozinha', 'Do cru ao *pronto*', 'Duas fotos do mesmo preparo.', { r: 1 }],
    ['finodupla', 'e', 'Casa e equipe', 'Antes e depois', '', '', '', { l: ['Antes', 'Depois'] }],
    ['finofrase', 'e', 'Casa e equipe', 'Depoimento', '', 'Escreva aqui o que a pessoa *falou* sobre a casa.', '', { a: 'Primeiro nome' }],
    ['finofrase', 'k', 'Casa e equipe', 'Depoimento no papel', '', 'Escreva aqui o que a pessoa *falou* sobre a casa.', '', { x: 1, a: 'Primeiro nome' }],
    ['finofrase', 'e', 'Casa e equipe', 'Depoimento sobre a foto', '', 'Escreva aqui o que a pessoa *falou* sobre a casa.', '', { f: 1, a: 'Primeiro nome' }],
    ['finojanela', 'k', 'Casa e equipe', 'O detalhe', 'De perto', 'O *detalhe*', 'Conte o que aparece na foto.', { x: 1 }],
    ['finotopo', 'e', 'Casa e equipe', 'O espaço', 'O espaço', 'Um canto da *casa*', 'Conte por que ele é especial.'],
    ['finovazio', 'e', 'Datas', 'Obrigado', '', 'Obrigado', 'Por cada mesa, por cada volta.', { f: 1 }],
    ['finovazio', 'k', 'Datas', 'Natal', 'Natal', 'Um Natal de mesa *cheia*', 'São os votos de toda a equipe.', { x: 1 }],
    ['finovazio', 'e', 'Datas', 'Ano novo', 'Ano novo', 'Um ano *bom*', 'Obrigado por estar com a gente.'],
    ['finofoto', 'e', 'Datas', 'Dia das Mães', 'Dia das Mães', 'O dia é *dela*', 'Reserve com antecedência.'],
    ['finolado', 'e', 'Datas', 'Dia dos Pais', 'Dia dos Pais', 'À mesa com *ele*', 'Reserve com antecedência.'],
    ['finoconvite', 'e', 'Datas', 'Dia dos Namorados', '12 de junho', 'Só vocês *dois*', 'Reserve pelo link da bio.', { a: 'A partir das 00h' }],
    ['finofoto', 'e', 'Datas', 'Aniversário da casa', 'Aniversário', '00 anos de *casa*', 'Obrigado a quem fez parte.'],
    ['finojanela', 'e', 'Datas', 'Aniversário de alguém', 'Hoje', 'Parabéns, *nome*', 'Uma linha com carinho.'],
    // cara nova: foto quente, carvão e papel, letra fina e símbolo pequeno
    ['zreel', 'e', 'Cara nova', 'Capa de Reels com data', '', 'Nome da noite', 'Uma linha que convida, sem pressa.', { a: '00 de mês  |  00h' }]
  ];

  // carrossel: capa, meio e fim. Cada página: [desenho, esquema, textos]
  function p(d, e, o, t, s, x) { var r = { o: o, t: t, s: s }, k; for (k in x || {}) r[k] = x[k]; return [d, e, r]; }
  // menus de festa: todas as telas na mesma cor, sem faixa de outro tom
  function menuFesta(e) {
    function m(o, t, c) { return p('cardapiopapel', e, o, t, '', { liso: 1, c: c }); } var pr = 'Nome do prato | o que vem nele';
    return [p('papel', e, 'Data especial', 'Menu de *festa*', 'Arraste para ver o menu', { liso: 1 }), m('Entradas', 'Para *começar*', [pr, pr, pr].join('\n')), m('Principais', 'Da *brasa*', [pr, pr, pr].join('\n')), m('Doces', 'Para *fechar*', 'Nome do doce | o que vem nele\nNome do doce | o que vem nele'), p('simbologigante', e, 'Reservas', 'Garanta a sua *mesa*', 'Pelo link da bio.')];
  }
  function menuLinhas(e) {
    function m(t, b) { return p('itens', e, 'Nome da *data* | 0000', t, '*Uma linha* de apoio', { liso: 1, b: b, l: ['Primeiro item', 'Segundo item', 'Terceiro item', 'Quarto item', 'Quinto item', 'Sexto item'] }); }
    return [p('papel', e, 'Data especial', 'Menu de *festa*', 'Arraste para ver o menu', { liso: 1 }), m('Pista fria', 'Menu *02/05*'), m('Pista quente', 'Menu *03/05*'), m('Doces', 'Menu *04/05*'), p('simbologigante', e, 'Reservas', 'Garanta a sua *mesa*', 'Pelo link da bio.')];
  }
  var CARR = [
    ['Almoço com preços', [p('lockup', 'e', 'Almoço', 'Executivo', 'Ter a sex  |  00h às 00h'), p('cardapiorustico', 'e', 'Executivo | *Ter a sex* | 00h às 00h', 'Para o dia a dia', '', { c: 'Nome do prato. | O que vem nele, em uma linha. | 00\nNome do prato. | O que vem nele, em uma linha. | 00\nNome do prato. | O que vem nele, em uma linha. | 00\nNome do prato. | O que vem nele, em uma linha. | 00' }), p('precofoto', 'e', '', 'Nome do prato', 'O que vem nele, em uma linha.', { n: '00' }), p('cardapiorustico', 'e', 'Executivo | *Ter a sex* | 00h às 00h', 'Da *brasa*', '', { c: 'Nome do prato. | O que vem nele, em uma linha. | 00\nNome do prato. | O que vem nele, em uma linha. | 00\nNome do prato. | O que vem nele, em uma linha. | 00\nNome do prato. | O que vem nele, em uma linha. | 00' }), p('precofoto', 'e', '', 'Nome do prato', 'O que vem nele, em uma linha.', { n: '00' })], 1],
    ['Dúvidas da casa', [p('duvidacapa', 'e', '', '5 principais *dúvidas* sobre a *casa*', ''), p('duvida', 'm', '', 'Tem opção *sem carne?*', 'Responda aqui.'), p('duvidaesq', 'm', '', 'Como funciona o *acesso?*', 'Responda aqui.'), p('duvida', 'm', '', 'Precisa *reservar?*', 'Responda aqui.'), p('duvidaesq', 'm', '', 'Aceita *animais?*', 'Responda aqui.'), p('duvida', 'm', '', 'Tem espaço para *grupos?*', 'Responda aqui.')]],
    ['Jantar com convidado', [p('encontro', 'e', '00 de mês | 00h', 'Jantar *especial*', 'Nome de um  +  Nome do outro'), p('convidado', 'e', 'Nome do *evento* | 00.00', 'Nome do *convidado*', 'Conte quem é, em quatro ou cinco linhas.'), p('experiencia', 'e', 'Nome do *evento* | 00.00', 'A experiência', '', { l: ['Jantar a 4 mãos', '00 etapas', 'Harmonização guiada', 'Cozinha na brasa'] }), p('cardapiorustico', 'e', 'Menu *harmonizado*', 'O menu', '', { c: '# Entradas\nNome do prato | o que vem nele\nNome do prato | o que vem nele\n# Principais\nNome do prato | o que vem nele\n# Sobremesa\nNome do doce | o que vem nele' }), p('recado', 'e', '', 'Poucos lugares', 'Reserve pelo link da bio')], 1],
    ['Menu em linhas, papel', menuLinhas('k'), 1],
    ['Menu em linhas, vermelho', menuLinhas('m'), 1],
    ['Menu em linhas, preto', menuLinhas('e'), 1],
    ['Primeira vez aqui', [p('trio', 'e', 'O que pedir na sua', 'Primeira vez', ''), p('marcatexto', 'e', '', 'A entrada', 'Nome do prato'), p('marcatexto', 'e', '', 'O principal', 'Nome do prato'), p('marcatexto', 'e', '', 'A sobremesa', 'Nome do doce')], 1],
    ['Menu de festa, papel', menuFesta('k'), 1],
    ['Menu de festa, vermelho', menuFesta('m'), 1],
    ['Menu de festa, preto', menuFesta('e'), 1],
    ['Almoço da semana', [p('lockup', 'e', 'Almoço', 'Executivo', 'Ter a sex  |  00h às 00h'), p('nomeprato', 'e', '', 'Primeiro prato', 'O que vem nele.'), p('nomeprato', 'e', '', 'Segundo prato', 'O que vem nele.'), p('nomeprato', 'e', '', 'Terceiro prato', 'O que vem nele.'), p('simbologigante', 'm', '', 'Vem almoçar', 'Chame por mensagem.')], 1],
    ['Encontro especial', [p('encontro', 'e', '00 de mês', 'Noite a *quatro mãos*', 'Nome de um  +  Nome do outro'), p('fotorasgo', 'e', 'Quem vem', 'Nome do *convidado*', 'Conte quem é, em duas linhas.'), p('fotorasgo', 'e', 'Quem recebe', 'Nome da *casa*', 'Conte quem é, em duas linhas.'), p('recado', 'e', '', 'Poucos lugares', 'Reserve pelo link da bio')]],
    ['Dicas em texto', [p('manifesto', 'e', 'Arraste', 'Três coisas que *ninguém* conta', ''), p('numero', 'e', '', 'Primeira dica', 'Explique em duas linhas.', { n: '1' }), p('numero', 'c', '', 'Segunda dica', 'Explique em duas linhas.', { n: '2' }), p('numero', 'e', '', 'Terceira dica', 'Explique em duas linhas.', { n: '3' }), p('centro', 'm', 'Gostou?', 'Salve para não *esquecer*', '')]],
    ['Passo a passo com fotos', [p('fotocheia', 'e', 'Passo a passo', 'Como a gente *faz*', 'Arraste para ver'), p('fototopo', 'e', 'Passo 1', 'Comece *assim*', 'Descreva a etapa.'), p('fototopo', 'e', 'Passo 2', 'Depois, *isto*', 'Descreva a etapa.'), p('fototopo', 'e', 'Passo 3', 'E está *pronto*', 'Descreva a etapa.'), p('icone', 'm', '', 'Vem provar', 'Chame por mensagem.', { ic: 'garfo' })]],
    ['Álbum do evento', [p('fotocanto', 'e', 'Aconteceu', 'Foi *assim*', '00 de mês'), p('tresfotos', 'e', 'A chegada', 'Casa *cheia*', ''), p('duasfotos', 'e', '', 'Os *momentos*', 'Marque quem apareceu.'), p('polaroid', 'e', '', 'Obrigado!', 'Até a próxima.')]],
    ['Conheça a equipe', [p('icone', 'e', '', 'Quem faz *acontecer*', 'Arraste para conhecer', { ic: 'gente' }), p('fotocirculo', 'e', '', 'Nome', 'O que faz aqui.'), p('fotocirculo', 'c', '', 'Nome', 'O que faz aqui.'), p('fotocirculo', 'e', '', 'Nome', 'O que faz aqui.'), p('manifesto', 'm', '', 'Quer entrar para o time?', '')]],
    ['Perguntas frequentes', [p('gigante', 'e', 'Perguntas', 'Tira dúvidas', 'As que mais chegam por mensagem.'), p('pergunta', 'e', '', 'Precisa reservar?', '', { c: 'Responda aqui.' }), p('pergunta', 'e', '', 'Tem estacionamento?', '', { c: 'Responda aqui.' }), p('pergunta', 'e', '', 'Aceita cartão?', '', { c: 'Responda aqui.' }), p('centro', 'c', 'Outra dúvida?', 'Mande uma *mensagem*', '')]],
    ['Novidades do cardápio', [p('fotocheia', 'e', 'Cardápio novo', 'Tem prato *novo* na casa', 'Arraste'), p('preco', 'e', '', 'Nome do prato', 'O que vem nele.'), p('preco', 'e', '', 'Nome do prato', 'O que vem nele.'), p('preco', 'e', '', 'Nome do prato', 'O que vem nele.'), p('convite', 'm', 'Reservas', 'Venha provar', 'Chame por mensagem.', { a: 'A partir de hoje' })], 1],
    ['Nossa história', [p('regua', 'c', 'Nossa história', 'Como tudo *começou*', '', { c: 'Uma frase para abrir.' }), p('fotolado', 'c', 'O começo', 'A *ideia*', '', { c: 'Conte o início.' }), p('fotolado', 'c', 'O caminho', 'O *trabalho*', '', { c: 'Conte o que mudou.' }), p('fotocheia', 'e', 'Hoje', 'Onde *estamos*', 'E para onde vamos.')]],
    ['Mitos e verdades', [p('estampa', 'e', '', 'Mitos e verdades', 'Arraste e confira'), p('colunas', 'e', '', 'Primeiro *mito*', '', { l: ['Mito | O que dizem.', 'Verdade | O que é.'] }), p('colunas', 'c', '', 'Segundo *mito*', '', { l: ['Mito | O que dizem.', 'Verdade | O que é.'] }), p('citacao', 'e', '', 'Resuma o que a pessoa precisa lembrar.', '', { a: '{nome}' })]],
    ['Lista para salvar', [p('cartaz', 'e', '', 'Guarde esta *lista*', 'Arraste'), p('lista', 'e', 'Parte 1', 'Para *começar*', '', { l: ['Item', 'Item', 'Item', 'Item'] }), p('lista', 'c', 'Parte 2', 'Para *continuar*', '', { l: ['Item', 'Item', 'Item', 'Item'] }), p('selo', 'e', 'Pronto', 'Salve e use', '')]],
    ['Agenda do mês', [p('gigante', 'm', 'Agenda', 'Mês', 'O que vem por aí'), p('dia', 'e', '20h', 'Primeiro *evento*', 'Uma linha.'), p('dia', 'e', '20h', 'Segundo *evento*', 'Uma linha.'), p('dia', 'e', '20h', 'Terceiro *evento*', 'Uma linha.'), p('centro', 'e', 'Reservas', 'Escolha o seu *dia*', '')]],
    ['Depoimentos', [p('icone', 'c', '', 'O que dizem da *gente*', 'Arraste para ler', { ic: 'coracao' }), p('citacao', 'e', '', 'Primeiro depoimento.', '', { a: 'Nome' }), p('fotocitacao', 'e', '', 'Segundo depoimento.', '', { a: 'Nome' }), p('citacao', 'c', '', 'Terceiro depoimento.', '', { a: 'Nome' })]],
    ['Antes e depois', [p('faixa', 'e', 'Transformação', 'Olha a *diferença*', ''), p('antesdepois', 'e', '', 'Primeiro', '', { l: ['Antes', 'Depois'] }), p('antesdepois', 'e', '', 'Segundo', '', { l: ['Antes', 'Depois'] }), p('pincelada', 'e', 'Gostou?', 'Fale com a gente', '')]],
    ['Escolha o seu corte', [p('icone', 'e', '', 'Qual corte é o *seu*?', 'Arraste', { ic: 'boi' }), p('fotomoldura', 'e', '', 'Primeiro *corte*', 'Sabor, ponto e tamanho.'), p('fotomoldura', 'c', '', 'Segundo *corte*', 'Sabor, ponto e tamanho.'), p('fotomoldura', 'e', '', 'Terceiro *corte*', 'Sabor, ponto e tamanho.'), p('gigante', 'm', 'Conte nos comentários', 'E aí?', '')], 1],
    ['Notícia em capítulos', [p('jornal', 'c', 'Edição especial', 'A manchete vem *aqui*', '', { c: 'O resumo da notícia em três linhas.' }), p('regua', 'c', 'O que muda', 'O primeiro *ponto*', '', { c: 'Explique.' }), p('regua', 'c', 'Quando', 'O segundo *ponto*', '', { c: 'Explique.' }), p('horario', 'c', '', 'Resumo', '', { ic: 'data', l: ['O quê | texto', 'Quando | 00/00', 'Onde | texto'] })]]
  ];
  // carrossel contínuo: [nome, estilo, esquema, textos das páginas]
  var CONT = [
    ['Papel rasgado', 'rasgo', 'escuro', ['Um dia de *fogo*', 'A brasa', 'O corte', 'A mesa', 'Vem *ver*']],
    ['Papel rasgado, claro', 'rasgo', 'papel', ['Do campo à *mesa*', 'De onde vem', 'Como fazemos', 'Vem *provar*']],
    ['Panorama', 'panorama', 'escuro', ['Uma imagem, *várias* telas', 'Continue *arrastando*', 'O melhor vem no *fim*', 'Vem *ver*']],
    ['Panorama claro', 'panorama', 'claro', ['Olhe com *calma*', 'Cada parte conta *algo*', 'Vem com a gente']],
    ['Faixa de fotos', 'faixa', 'escuro', ['Um dia na *casa*', 'De manhã', 'No meio do dia', 'À noite', 'Amanhã tem *mais*']],
    ['Faixa de fotos, claro', 'faixa', 'claro', ['Nossa *coleção*', 'O primeiro', 'O segundo', 'Qual é o seu?']],
    ['Faixa na cor da marca', 'faixa', 'marca', ['Bastidores', 'Preparo', 'Resultado', 'Obrigado!']],
    ['Linha do tempo', 'linha', 'escuro', ['A nossa *linha* do tempo', 'O começo', 'A mudança', 'Hoje', 'E *amanhã*?']],
    ['Linha do tempo, claro', 'linha', 'claro', ['Do pedido à *mesa*', 'Você pede', 'A gente prepara', 'Você aproveita']],
    ['Colagem', 'colagem', 'escuro', ['Recortes do *mês*', 'Encontros', 'Risadas', 'Mesa cheia', 'Até *já*']],
    ['Colagem clara', 'colagem', 'claro', ['Diário da *semana*', 'Segunda', 'Quarta', 'Sexta']],
    ['Palavra gigante', 'palavra', 'escuro', ['Leia *devagar*', 'Primeira parte', 'Segunda parte', 'Fim']],
    ['Palavra na cor da marca', 'palavra', 'marca', ['Uma palavra só', 'Atravessa', 'Todas as telas']],
    ['Janelas em arco', 'arcos', 'escuro', ['Entre e *fique*', 'O salão', 'A cozinha', 'A sua mesa']],
    ['Janelas em arco, claro', 'arcos', 'claro', ['Um passeio pela *casa*', 'Por fora', 'Por dentro', 'Volte *sempre*']],
    ['Pincelada contínua', 'onda', 'escuro', ['Siga o *traço*', 'Ele continua', 'Mais um pouco', 'Chegou!']]
  ];
  C.ESTILOS = { normal: [['cheia', 'Foto inteira'], ['topo', 'Foto em cima'], ['moldura', 'Foto com moldura'], ['lado', 'Texto ao lado'], ['polaroid', 'Polaroid'], ['bloco', 'Bloco sobre a foto'], ['rasgo', 'Foto rasgada'], ['etiqueta', 'Nome na etiqueta']], continuo: [['rasgo', 'Papel rasgado'], ['faixa', 'Faixa de fotos'], ['panorama', 'Panorama'], ['colagem', 'Colagem'], ['linha', 'Linha do tempo'], ['arcos', 'Janelas em arco'], ['palavra', 'Palavra gigante'], ['onda', 'Pincelada']] };

  var VIDEO = [['barra', 'e', 'Título com barra', 'Título do *vídeo*', 'Uma linha de apoio'], ['tarja', 'e', 'Título em tarja', 'Olha como a gente faz isso', ''], ['tarja', 'c', 'Tarja, versão clara', 'Três segredos da casa', ''], ['topo', 'e', 'Título no alto', 'Espera até o *final*', ''], ['topo', 'c', 'Título no alto, claro', 'Receita da *casa*', ''], ['pincel', 'e', 'Pincelada', 'Direto ao ponto', ''], ['pincel', 'c', 'Pincelada clara', 'Hoje tem', ''], ['contorno', 'e', 'Letra com contorno', 'Olha *isso*', ''], ['legenda', 'e', 'Legenda de fala', 'Escreva aqui a frase falada', ''], ['legenda', 'c', 'Legenda clara', 'Escreva aqui a frase falada', ''], ['capitulo', 'e', 'Capítulo numerado', 'Primeiro passo', ''], ['lugar', 'e', 'Lugar', '{nome}', '{cidade}'], ['lugar', 'c', 'Lugar, claro', '{nome}', '{cidade}'], ['assina', 'e', 'Encerramento', '{arroba}', 'Siga para ver mais'], ['assina', 'c', 'Encerramento claro', '{arroba}', 'Siga para ver mais'], ['preco', 'e', 'Item com preço', 'Nome do item', '']];
  var CAPA = [['reelsrasgo', 'e', 'Reels com foto rasgada', 'Título do *Reels*', '{arroba}'], ['reelsrasgo', 'k', 'Reels rasgado, papel', 'Título do *Reels*', '{arroba}'], ['reels', 'e', 'Reels com foto', 'Título do *Reels*', '{arroba}'], ['reels', 'c', 'Reels com foto, claro', 'Título do *Reels*', '{arroba}'], ['reelsicone', 'e', 'Reels com ícone', 'Bastidores', '{nome}', 'camera'], ['reelsicone', 'c', 'Reels com ícone, claro', 'Receita', '{nome}', 'fogo'], ['reelsicone', 'm', 'Reels na cor da marca', 'Dica', '{nome}', 'estrela'], ['reelsfaixa', 'e', 'Reels com faixa', 'Episódio 1', '']];

  var MENU = '# Entrada\nNome do prato | o que vem nele\nNome do prato | o que vem nele\n# Principal\nNome do prato | o que vem nele\nNome do prato | o que vem nele\nNome do prato | o que vem nele\n# Sobremesa\nNome do doce | o que vem nele';
  // tamanhos que enchem a folha A4 sem sobra: [nome, mm]
  C.TAMANHOS = { 1: ['1 por folha (A4)', [198, 285]], 2: ['2 por folha', [140, 196]], 3: ['3 por folha (comprido)', [94, 196]], 4: ['4 por folha', [98, 140]], 8: ['8 por folha (plaquinha)', [98, 70]] };
  var CARD = [['fino', 'k', 'Papel com símbolo', 4], ['fino', 'e', 'Escuro com símbolo', 2], ['classico', 'c', 'Clássico, claro', 4], ['classico', 'e', 'Clássico, escuro', 4], ['rupestre', 'e', 'Estampa da marca', 2], ['rupestre', 'c', 'Estampa da marca, claro', 2], ['lista', 'c', 'Topo colorido', 4], ['lista', 'e', 'Topo colorido, escuro', 2], ['minimo', 'c', 'Simples, comprido', 3], ['minimo', 'e', 'Simples, escuro', 3], ['foto', 'c', 'Com foto', 2], ['foto', 'e', 'Com foto, escuro', 2], ['classico', 'p', 'Folha inteira', 1], ['plaquinha', 'c', 'Plaquinha de mesa', 8], ['plaquinha', 'e', 'Plaquinha escura', 8]];
  var PDFS = [
    ['Apresentação da marca', 'claro', [['capa', { t: 'Conheça a *{nome}*', s: '{frase}' }], ['texto', { t: 'Quem somos', c: 'Conte em dois ou três parágrafos quem é a marca, o que faz e para quem.' }], ['fotos', { t: 'O espaço', c: 'Descreva as fotos.' }], ['texto', { t: 'Fale com a gente', c: '{endereco}\n{telefone}\n{site}\n{arroba}' }]]],
    ['Proposta para evento', 'claro', [['capa', { t: 'Proposta para o seu *evento*', s: 'Preparada para: nome do cliente' }], ['texto', { t: 'O evento', c: 'Data: 00/00\nHorário: 00h às 00h\nPessoas: 00\nEspaço: descreva' }], ['itens', { t: 'O que está incluído', c: MENU, s: 'Valores e condições na próxima página' }], ['texto', { t: 'Valores e condições', c: 'Valor por pessoa: R$ 00\nSinal: 00%\nPagamento: descreva\nCancelamento: descreva\nProposta válida até 00/00' }]]],
    ['Cardápio A4', 'claro', [['itens', { t: 'Cardápio', c: MENU.replace(/\| o que vem nele/g, '| o que vem nele | R$ 00'), s: '{horario}' }]]],
    ['Cardápio A4, escuro', 'escuro', [['itens', { t: 'Cardápio', c: MENU.replace(/\| o que vem nele/g, '| o que vem nele | R$ 00'), s: '{horario}' }]]],
    ['Papel timbrado', 'claro', [['timbrado', { c: 'Cidade, 00 de mês de 0000\n\nÀ atenção de:\n\nEscreva aqui o texto.\n\nAtenciosamente,\n{nome}' }]]],
    ['Material para imprensa', 'escuro', [['capa', { t: '{nome}', s: 'Material para imprensa' }], ['texto', { t: 'Em resumo', c: 'O que é, onde fica, desde quando e o que tem de diferente.' }], ['fotos', { t: 'Fotos', c: 'Crédito das fotos: nome.' }]]]
  ];
  var SL = [
    ['Apresentação da empresa', 'escuro', [['capa', { t: 'Conheça a *{nome}*', s: '{frase}' }], ['texto', { t: 'Quem *somos*', c: 'Conte a história em poucas linhas.' }], ['topicos', { t: 'O que nos *move*', l: ['Primeiro | Explique. | fogo', 'Segundo | Explique. | gente', 'Terceiro | Explique. | estrela'] }], ['foto', { t: 'O nosso *espaço*', s: 'Uma linha sobre o lugar.' }], ['numeros', { t: 'Em *números*', l: ['00 | anos', '00 | pessoas na equipe', '00 | clientes por mês'] }], ['galeria', { t: 'De *perto*' }], ['fim', { t: 'Vamos *conversar*?', s: '{telefone}\n{arroba}\n{site}' }]]],
    ['Proposta de evento', 'claro', [['capa', { t: 'O seu *evento* aqui', s: 'Preparada para: nome do cliente' }], ['duas', { t: 'O *espaço*', c: 'Capacidade, ambientes e o que está incluído.' }], ['cardapio', { t: 'O *cardápio*', c: MENU }], ['numeros', { t: '*Valores*', l: ['R$ 00 | por pessoa', '00 | pessoas, no mínimo', '00h | de duração'] }], ['fim', { t: 'Vamos *marcar*?', s: '{telefone}\n{arroba}' }]]],
    ['Resultados do mês', 'claro', [['capa', { t: 'Resultados do *mês*', s: 'Mês de 0000' }], ['numeros', { t: 'Os *números*', l: ['00 | clientes', 'R$ 00 | de média', '00% | em relação ao mês anterior'] }], ['topicos', { t: 'O que *aprendemos*', l: ['Deu certo | Explique. | certo', 'Melhorar | Explique. | caneta', 'Próximo passo | Explique. | seta'] }], ['fim', { t: 'Obrigado', s: '' }]]],
    ['Plano de conteúdo', 'escuro', [['capa', { t: 'Plano de *conteúdo*', s: 'Mês de 0000' }], ['secao', { t: 'O que vamos contar', s: 'Os assuntos do mês', n: '1' }], ['topicos', { t: 'Três *assuntos*', l: ['Produto | O que mostrar. | camera', 'Pessoas | Quem aparece. | gente', 'Agenda | O que divulgar. | data'] }], ['texto', { t: '*Calendário*', c: 'Semana 1: tema\nSemana 2: tema\nSemana 3: tema\nSemana 4: tema' }], ['fim', { t: 'Mãos à *obra*', s: '{arroba}' }]]]
  ];
  C.LEGENDAS = [
    ['Apresentar um produto', 'Chegou o que faltava. 🔥\n\n[Nome do produto]: [o que ele tem de especial, em uma linha].\n\n📍 {endereco}\n🕐 {horario}\n\nQuem vem com você? Marque aqui.'],
    ['Prato do dia', 'Hoje tem [prato]. 🥩\n\n[O que vem nele.]\n\nAté acabar.\n📍 {endereco}', 1], ['Convite para reservar', 'Sua mesa está a uma mensagem de distância.\n\nDiga o dia, o horário e quantas pessoas. A gente cuida do resto.\n\n📲 {telefone}\n🔗 {site}'],
    ['Estamos abertos', 'Portas abertas! 🙌\n\nHoje das [00h] às [00h].\n📍 {endereco}'], ['Hoje não abrimos', 'Hoje não abrimos.\n\nVoltamos [dia], às [00h]. Obrigado pela compreensão!'], ['Bastidores', 'O que você não vê quando chega: [conte o que acontece antes de abrir].\n\nGosta de ver os bastidores? Conte nos comentários.'],
    ['Apresentar alguém da equipe', 'Este é [nome], que cuida de [função] por aqui há [tempo].\n\nPergunta que não quer calar: [pergunta divertida e a resposta].'], ['Depoimento', '"[Cole aqui o que o cliente escreveu]"\n\nObrigado, [nome]! É por isso que a gente faz.\n\nJá veio? Conte como foi.'], ['Evento', '📅 [00/00], às [00h]\n📍 {endereco}\n\n[O que vai acontecer, em duas linhas.]\n\nVagas limitadas: reserve por mensagem.'],
    ['Depois do evento', 'Que noite! 🎉\n\nObrigado a todo mundo que veio. Se você aparece em alguma foto, marque-se.\n\nA próxima é em [00/00].'], ['Promoção com regras', '[A oferta, em uma linha.]\n\n✔ Válida de [00/00] a [00/00]\n✔ [Condição]\n✔ Não acumula com outras promoções\n\nDúvidas? Chame por mensagem.'], ['Enquete', 'Precisamos resolver isto de uma vez: [opção 1] ou [opção 2]?\n\nVote nos comentários. 👇'],
    ['Curiosidade', 'Você sabia que [curiosidade]?\n\n[Explique em duas linhas.]\n\nSalve para contar na próxima conversa.'], ['Passo a passo', 'Como a gente faz:\n\n1. [Primeiro passo]\n2. [Segundo passo]\n3. [Terceiro passo]\n\nFicou com vontade? {arroba}'], ['Nossa história', 'Tudo começou em [ano], com [como começou].\n\nHoje, [onde a marca está].\n\nObrigado por fazer parte.'],
    ['Vaga de emprego', 'Estamos contratando! 📣\n\nVaga: [cargo]\nHorário: [horário]\nO que esperamos: [requisitos]\n\nEnvie seu currículo para [contato].'], ['Data comemorativa', 'Feliz [data]! ❤️\n\n[Uma mensagem curta e sincera.]\n\nCom carinho, equipe {nome}.'], ['Novo horário', 'Atenção: mudamos o nosso horário.\n\n🕐 {horario}\n\nSalve este post.'], ['Bom fim de semana', 'A semana acabou. Falta escolher com quem você vem.\n\n📍 {endereco}\n📲 {telefone}'], ['Carrossel contínuo', 'Arraste devagar. ➡️\n\n[Conte o que a pessoa vai ver.]\n\nQual parte você mais gostou?']
  ];

  // ---------- monta a peça ----------
  function cp(o) { return JSON.parse(JSON.stringify(o)); }
  function limpa(els, esq, pag) { return els.map(function (e) { e = cp(e); ['x', 'y', 'w', 'h', 'tam'].forEach(function (k) { if (e[k] !== undefined) e[k] = Math.round(e[k] * 10) / 10; }); if (!e.e) e.e = esq; if (pag !== undefined) e.p = pag; return e; }).filter(function (e) { return e.k !== 't' || e.txt !== '' || e.id === 'apoio' || e.id === 'olho'; }); }
  function peca(nome, tipo, w, h, n, els, x) { var o = { v: 1, nome: nome, tipo: tipo, w: w, h: h, n: n, continuo: 0, els: els }, k; for (k in x || {}) o[k] = x[k]; return o; }
  function desenha(tab, nome, w, h, story, t) { var f = tab[nome]; if (!f) throw new Error('desenho ' + nome); var r = f(DS.area(w, h, story), t); return tab === DS.lista && nome.charAt(0) !== 'z' ? DS.legivel(r) : r; }   // z = cara nova: a letra já sai no tamanho certo
  C.paginas = function (nome, tipo, w, h, pgs, story) { var els = []; pgs.forEach(function (g, i) { els = els.concat(limpa(desenha(DS.lista, g[0], w, h, story, g[2]), E[g[1]] || g[1], i)); }); return peca(nome, tipo, w, h, pgs.length, els); };

  // carrossel contínuo: uma tela só, larga; o texto fica dentro de cada página e as fotos atravessam o corte. nf = quantas fotos
  C.continuo = function (nome, estilo, esq, textos, nf, w, h) {
    w = w || C.FORMATOS.post[1]; h = h || C.FORMATOS.post[2]; var n = textos.length, tot = n * w, X = 84, L = w - 2 * X, els = [], i, r = h / 1350, y0 = h > 1700 ? 130 : 0, T = DS.TI, F = DS.F, R = DS.R;
    function g(v) { return v * r; } function cor2(c, a) { return { k: 'b', x: -20, y: c, w: tot + 40, h: a, cor: 'destaque', sem: 5 }; }
    if (nf === undefined) nf = estilo === 'palavra' || estilo === 'onda' ? Math.max(1, n - 1) : n - 1; nf = Math.max(1, nf);
    els.push(R(0, 0, tot, h, 'fundo', { trava: 1 }));
    var passo = (tot - 0) / nf, topo, alt;
    if (estilo === 'panorama') { for (i = 0; i < nf; i++) els.push(F(Math.round(i * passo), 0, Math.ceil(passo) + 1, h)); els.push({ k: 'g', x: 0, y: h * 0.36, w: tot, h: h * 0.64, cor: 'fundo', forca: 0.95, trava: 1 }); topo = h * 0.62; }
    else if (estilo === 'rasgo') {
      // fotos de alturas alternadas que atravessam o corte, faixa de papel atrás e o símbolo gigante dividido entre as duas últimas telas
      els.push({ k: 'r', x: -60, y: y0 + g(250), w: tot + 120, h: g(420), cor: 'painel', rasgo: 'tb', trava: 1 }); var gr = 34, lw = (tot - gr * (nf + 1)) / nf; for (i = 0; i < nf; i++) els.push(F(gr + i * (lw + gr), i % 2 ? y0 + g(150) : -g(20), lw, i % 2 ? g(640) : y0 + g(720), { rasgo: 'tblr' }));
      els.push(DS.I('marca', (n - 1) * w - g(270), y0 + g(270), g(540), 'destaque')); topo = y0 + g(850); }
    else if (estilo === 'faixa') { alt = g(620); els.push(R(0, y0 + g(110), tot, alt + 40, 'painel')); var gp = 26, fw = (tot - gp * (nf + 1)) / nf; for (i = 0; i < nf; i++) els.push(F(gp + i * (fw + gp), y0 + g(110) + 20, fw, alt, { raio: 16 })); topo = y0 + g(830); }
    else if (estilo === 'linha') { els.push(R(0, y0 + g(420), tot, 12, 'destaque')); for (i = 0; i < nf; i++) { var cx = nf === n - 1 ? (i + 1) * w : (i + 0.5) * passo, q = g(500); els.push(R(cx - q / 2 - 14, y0 + g(426) - q / 2 - 14, q + 28, q + 28, 'destaque', { raio: 'c' }), F(cx - q / 2, y0 + g(426) - q / 2, q, q, { raio: 'c' })); } topo = y0 + g(770); }
    else if (estilo === 'colagem') { els.push(cor2(y0 + g(300), g(300))); for (i = 0; i < nf; i++) { var c2 = nf === n - 1 ? (i + 1) * w : (i + 0.5) * passo, a = g(480); els.push(F(c2 - a / 2, y0 + g(130) + (i % 2 ? 50 : 0), a, a, { moldura: 'claro', pe: 1, rot: i % 2 ? 5 : -5 })); } topo = y0 + g(850); }
    else if (estilo === 'arcos') { for (i = 0; i < nf; i++) { var c3 = nf === n - 1 ? (i + 1) * w : (i + 0.5) * passo, aw = 620, ah = g(i % 2 ? 580 : 690); els.push(R(c3 - aw / 2 - 18, y0 + g(790) - ah - 18, aw + 36, ah + 18, 'destaque', { raio: 60 }), F(c3 - aw / 2, y0 + g(790) - ah, aw, ah, { raio: 'arco' })); } els.push(R(0, y0 + g(790), tot, 10, 'destaque')); topo = y0 + g(850); els = els.filter(function (e) { return !(e.k === 'r' && e.raio === 60); }); }
    else if (estilo === 'palavra') { els.push({ k: 't', id: 'palavra', fonte: 'titulo', txt: '{nome}', x: 0, y: y0 + g(120), w: tot, h: g(560), tam: g(620), min: 100, al: 'c', va: 'm', caixa: 1, cor: 'tinta', entre: 0.9, trava: 1 }); for (i = 0; i < nf; i++) { var c4 = nf === n - 1 ? (i + 1) * w : (i + 0.5) * passo, z = g(300); els.push(F(c4 - z / 2, y0 + g(480), z, z, { raio: 'c' })); } topo = y0 + g(830); }
    else { els.push(cor2(y0 + g(230), g(210)), { k: 'b', x: -20, y: y0 + g(560), w: tot + 40, h: g(70), cor: 'apoio2', sem: 12 }); for (i = 0; i < nf; i++) { var c5 = nf === n - 1 ? (i + 1) * w : (i + 0.5) * passo; els.push(F(c5 - 270, y0 + g(120), 540, g(560), { raio: 28 })); } topo = y0 + g(790); }
    textos.forEach(function (t, j) {
      if (typeof t === 'string') t = { t: t, s: j === 0 ? 'Arraste para o lado' : j === n - 1 ? '{arroba}' : 'Escreva uma linha sobre esta parte.' };
      var x = j * w + X, sobra = h - topo - (h > 1700 ? 330 : 84);
      if (t.o) els.push(DS.T('olho', t.o, x, topo, L, 44, 30, { peso: 700, cor: 'tinta', caixa: 1, esp: 0.08 }));
      els.push(T(t.t, x, topo + (t.o ? 54 : 0), L, sobra * 0.52 - (t.o ? 54 : 0), 112, { va: 'm' }), DS.T('apoio', t.s || '', x, topo + sobra * 0.55, L, sobra * 0.24, 38, { cor: 'apoio' }));
      if (j === 0 || j === n - 1) els.push(DS.L(x, topo + sobra - 60, L * 0.6, 60)); if (j < n - 1) els.push(DS.I('seta', x + L - 74, topo + sobra - 66, 74));
    });
    return peca(nome, 'continuo', w, h, n, limpa(DS.legivel(els), esq), { continuo: 1 });
  };

  // "Montar com fotos": a pessoa manda as fotos e os textos, a Central faz o resto
  // o = {continuo, estilo, esq, formato, fotos: [ids], titulo, apoio, textos: ['Título | apoio'], fim, chamada}
  C.montar = function (o, perfil) {
    var f = C.FORMATOS[o.formato] || C.FORMATOS.post, w = f[1], h = f[2], fotos = o.fotos || [], tx = (o.textos || []).filter(function (s) { return String(s).trim(); }).map(function (s) { var q = String(s).split('|'); return { t: q[0].trim(), s: (q[1] || '').trim() }; }), capa = { o: o.olho || '', t: o.titulo || '{nome}', s: o.apoio || 'Arraste para o lado' }, fim = { t: o.fim || 'Vem com a gente', s: o.chamada || '{arroba}', b: '{arroba}' }, meio, pgs, r, i;
    var MAX = 20, story = o.formato === 'story';
    var D = { cheia: 'fotocheia', topo: 'fototopo', moldura: 'fotomoldura', lado: 'fotolado', polaroid: 'polaroid', bloco: 'fotobloco', rasgo: 'fotorasgo', etiqueta: 'nomeprato' }[o.estilo] || 'fotocheia', q = { escuro: 'e', claro: 'c', marca: 'm', painel: 'p', papel: 'k' }[o.esq] || 'e';
    if (o.unico) { r = C.paginas(o.titulo || 'Post', story ? 'story' : 'post', w, h, [[fotos.length ? D : 'manifesto', q, { o: capa.o, t: capa.t, s: o.apoio || '', c: o.apoio || '' }]], story); C.porFotos(r, fotos); return perfil ? C.preencher(r, perfil) : r; }
    if (o.continuo) {
      meio = tx.slice(0, MAX - 2); while (meio.length < Math.min(MAX - 2, Math.max(1, fotos.length - 1))) meio.push({ t: '', s: '' });
      r = C.continuo(o.titulo || 'Carrossel contínuo', o.estilo || 'faixa', o.esq || 'escuro', [capa].concat(meio, [fim]), Math.max(1, Math.min(fotos.length || meio.length + 1, 40)), w, h); r.nome = o.titulo || 'Carrossel contínuo';
    } else {
      pgs = [[D === 'fotolado' ? 'fotocanto' : D, q, capa]]; meio = Math.min(MAX - 2, Math.max(tx.length, fotos.length - 1, 0));
      for (i = 0; i < meio; i++) { var t = tx[i] || { t: '', s: '' }; pgs.push([fotos.length && i + 1 >= fotos.length ? 'centro' : !t.t && !t.s && fotos.length ? 'sofoto' : D, q, { o: '', t: t.t, s: t.s, c: t.s, b: ' ' }]); }
      pgs.push(['centro', q === 'm' ? 'e' : 'm', fim]); r = C.paginas(o.titulo || 'Carrossel', 'carrossel', w, h, pgs, story);
    }
    C.porFotos(r, fotos); return perfil ? C.preencher(r, perfil) : r;
  };
  DS.lista.sofoto = function (A) { return [DS.R(0, 0, A.W, A.H, 'fundo', { trava: 1 }), DS.F(0, 0, A.W, A.H)]; };
  // na ordem em que aparecem; foto que sobra fica de fora, espaço que sobra fica vazio
  C.porFotos = function (pc, ids) { var i = 0; pc.els.forEach(function (e) { if (e.k === 'f' && i < ids.length) { e.foto = ids[i++]; } }); return i; };
  C.preencher = function (pc, perfil) { var M = typeof MO !== 'undefined' ? MO : require('./motor.js'); pc = cp(pc); pc.els.forEach(function (e) { if (e.txt) e.txt = M.preencher(e.txt, perfil); }); return pc; };
  C.cardapio = function (des, esq, qtd, t, nome) { var mm = C.TAMANHOS[qtd][1], w = mm[0] * 10, h = mm[1] * 10, ls; if (des === 'plaquinha') { ls = String(t.c || '').split('\n').filter(function (x) { return x.trim() && x.trim().charAt(0) !== '#'; }).slice(0, 20); if (!ls.length) ls = ['Nome do prato | o que vem nele']; var els = []; ls.forEach(function (x, i) { els = els.concat(limpa(desenha(DS.menu, des, w, h, 0, { c: x }), esq, i)); }); return peca(nome || 'Plaquinhas', 'cardapio', w, h, ls.length, els, { mm: mm, porFolha: qtd, ger: { d: des, e: esq } }); } return peca(nome || 'Cardápio de evento', 'cardapio', w, h, 1, limpa(desenha(DS.menu, des, w, h, 0, t), esq, 0), { mm: mm, porFolha: qtd, ger: { d: des, e: esq } }); };
  // mudar de "4 por folha" para "2 por folha" refaz o desenho com os mesmos textos e a mesma foto
  C.textosCardapio = function (pc) {
    var t = { t: '', a: '', c: '', s: '' }, m = { titulo: 't', data: 'a', cardapio: 'c', rodape: 's' }, l = [];
    if (pc.ger && pc.ger.d === 'plaquinha') { pc.els.forEach(function (e) { if (e.id === 'titulo') l[e.p || 0] = e.txt; }); pc.els.forEach(function (e) { if (e.id === 'apoio' && e.txt) l[e.p || 0] += ' | ' + e.txt; }); t.c = l.join('\n'); return t; }
    pc.els.forEach(function (e) { if (m[e.id]) t[m[e.id]] = e.txt; }); return t;
  };
  // nome e data são opcionais; em branco, o desenho se ajusta
  C.nomeiaCardapio = function (pc, nome, data) { var t = C.textosCardapio(pc), r; t.t = String(nome || '').trim(); t.a = String(data || '').trim(); r = C.refazCardapio(pc, pc.porFolha, t); if (/^Cardápio/.test(r.nome) || !pc.id) r.nome = t.t ? 'Cardápio: ' + t.t.replace(/\*/g, '') : 'Cardápio de evento'; return r; };
  C.refazCardapio = function (pc, qtd, textos) { var f = [], r; pc.els.forEach(function (e) { if (e.k === 'f') f.push(e.foto); }); r = C.cardapio(pc.ger.d, pc.ger.e, qtd, textos || C.textosCardapio(pc), pc.nome); C.porFotos(r, f); ['id', 'perfil', 'legenda', 'alt', 'jogo', 'letras'].forEach(function (k) { if (pc[k]) r[k] = pc[k]; }); return r; };

  // manual da marca: logo, cores, letras e ícones do perfil, em A4
  C.manual = function (pf) { var MT = typeof MO !== 'undefined' ? MO : require('./motor.js');
    var W = 1240, H = 1754, X = 110, L = W - 2 * X, T = DS.T, TI = DS.TI, R = DS.R, c = pf.cores, els = [], ft = pf.fontes;
    function pg(n, esq, l) { els = els.concat(limpa([R(0, 0, W, H, 'fundo', { trava: 1 })].concat(l), esq, n)); }
    function cab(t) { return [TI(t, X, 110, L, 120, 92), R(X, 250, 140, 8, 'destaque')]; }
    pg(0, 'escuro', [{ k: 'o', x: 0, y: 0, w: W, h: H, passo: 230, op: 0.07, cor: 'texto', trava: 1 }, DS.L(X, 560, L, 220, 'c'), TI('Manual da marca', X, 880, L, 150, 110, { al: 'c', va: 'm' }), T('apoio', '{frase}', X, 1050, L, 100, 36, { al: 'c', cor: 'apoio' }), T('rodape', '{site}', X, H - 170, L, 50, 26, { al: 'c', cor: 'apoio' })]);
    var l = cab('Logo'); ['escuro', 'claro', 'marca'].forEach(function (e, i) { var y = 340 + i * 400; l.push(R(X, y, L, 340, 'fundo', { e: e, raio: 16 }), R(X, y, L, 340, 'linha', { raio: 16, contorno: 2 }), { k: 'l', x: X + 200, y: y + 90, w: L - 400, h: 160, al: 'c', e: e }); }); l.push(T('nota', 'Deixe em volta da logo um espaço livre do tamanho de metade da altura dela. Não estique, não incline e não troque as cores.', X, 1540, L, 120, 28, { cor: 'apoio' })); pg(1, 'claro', l);
    l = cab('Cores'); [['escuro', 'Escura', 'Fundo e texto'], ['claro', 'Clara', 'Fundo e texto'], ['destaque', 'Destaque', 'Uma palavra, uma faixa ou um botão por arte'], ['apoio', 'Segunda cor', 'Detalhes pequenos']].forEach(function (k, i) { var y = 340 + i * 320, h = c[k[0]]; l.push(R(X, y, 420, 260, h, { raio: 16 }), R(X, y, 420, 260, 'linha', { raio: 16, contorno: 2 }), T('nome', k[1], X + 480, y + 20, L - 480, 60, 42, { peso: 700 }), T('codigo', h + '   RGB ' + [1, 3, 5].map(function (n) { return parseInt(h.substr(n, 2), 16); }).join(', '), X + 480, y + 90, L - 480, 50, 30), T('uso', k[2], X + 480, y + 150, L - 480, 90, 28, { cor: 'apoio' })); }); pg(2, 'claro', l);
    pg(3, 'claro', cab('Letras').concat([T('r1', 'Títulos: ' + MT.fonte(pf, 'titulo').fam, X, 340, L, 50, 30, { peso: 700, cor: 'tinta' }), TI('Aa Bb Cc 123', X, 400, L, 230, 200), TI('Uma frase com *destaque*', X, 650, L, 160, 110), R(X, 860, L, 2, 'linha'), T('r2', 'Textos: ' + MT.fonte(pf, 'texto').fam, X, 910, L, 50, 30, { peso: 700, cor: 'tinta' }), T('a2', 'Aa Bb Cc 123', X, 970, L, 180, 130), T('p2', 'Texto corrido em frases curtas. Títulos sempre maiores que o texto, com só uma palavra em destaque.', X, 1170, L, 220, 36)]));
    l = cab('Ícones'); (pf.icones.length ? pf.icones : ['estrela', 'coracao', 'data', 'pino', 'fone', 'camera']).slice(0, 25).forEach(function (n, i) { l.push(DS.I(n, X + 20 + (i % 5) * 206, 350 + Math.floor(i / 5) * 210, 140, i % 2 ? 'texto' : 'tinta')); }); l.push(T('nota', 'Traço único, sem preenchimento, numa cor só.', X, 1450, L, 60, 28, { cor: 'apoio' }), DS.L(X, H - 200, L, 80, 'c')); pg(4, 'claro', l);
    return C.preencher(peca('Manual da marca', 'pdf', W, H, 5, els, { mm: [210, 297] }), pf);
  };

  // uma linha do catálogo no formato pedido: [nome, largura, altura]
  C.umModelo = function (m, tipo, f, st) { var x = m[7] || {}, t = { o: m[4], t: m[5], s: m[6] }, k; for (k in x) t[k] = x[k]; return peca(m[3], tipo, f[1], f[2], 1, limpa(desenha(DS.lista, m[0], f[1], f[2], st, t), E[m[1]], 0)); };

  // ---------- lista completa ----------
  C.todos = function (perfil) {
    var o = [], rest = !perfil || perfil.ramo === 'restaurante'; function por(id, tipo, grupo, nome, fn, r) { if (r && !rest) return; o.push({ id: id, tipo: tipo, grupo: grupo, nome: nome, criar: fn }); }
    function simples(l, tipo, w, h, st) { l.forEach(function (m, i) { var x = m[7] || {}; por(tipo + i, tipo, m[2], m[3], function () { return C.umModelo(m, tipo, x.fmt ? C.FORMATOS[x.fmt] : [0, w, h], st); }, x.r); }); }
    var PT = C.FORMATOS.post;
    simples(POST, 'post', PT[1], PT[2], 0);
    CARR.forEach(function (m, i) { por('carr' + i, 'carrossel', 'Carrossel', m[0], function () { return C.paginas(m[0], 'carrossel', PT[1], PT[2], m[1], 0); }, m[2]); });
    CONT.forEach(function (m, i) { por('cont' + i, 'continuo', 'Carrossel contínuo', m[0], function () { return C.continuo(m[0], m[1], m[2], m[3]); }); });
    simples(STORY, 'story', 1080, 1920, 1);
    VIDEO.forEach(function (m, i) { por('video' + i, 'video', 'Títulos para vídeo', m[2], function () { return peca(m[2], 'video', 1080, 1920, 1, limpa(desenha(DS.video, m[0], 1080, 1920, 1, { t: m[3], s: m[4] }), E[m[1]], 0), { vazado: 1 }); }); });
    CAPA.forEach(function (m, i) { por('capa' + i, 'capa', 'Capas de Reels', m[2], function () { return peca(m[2], 'capa', 1080, 1920, 1, limpa(desenha(DS.capa, m[0], 1080, 1920, 1, { t: m[3], s: m[4], ic: m[5] }), E[m[1]], 0)); }); });
    var IC = typeof ICONES !== 'undefined' ? ICONES : require('./icones.js'), pref = perfil && perfil.icones || [], nomes = pref.concat(Object.keys(IC).filter(function (k) { return pref.indexOf(k) < 0 && ['seta', 'certo', 'xis', 'aspas'].indexOf(k) < 0; }));
    nomes.forEach(function (k, i) { if (IC[k]) por('dest_' + k, 'capa', 'Ícones de destaque', IC[k].n, function () { return peca('Destaque: ' + IC[k].n, 'capa', 1080, 1080, 1, limpa(desenha(DS.capa, perfil && perfil.estilo && perfil.estilo.textura ? 'destaque3' : i % 2 ? 'destaque2' : 'destaque', 1080, 1080, 0, { ic: k }), 'escuro', 0)); }); });
    CARD.forEach(function (m, i) { por('card' + i, 'cardapio', 'Cardápio de evento', m[2], function () { return C.cardapio(m[0], E[m[1]], m[3], { t: m[0] === 'plaquinha' ? '' : 'Nome do evento', a: '00 de mês de 0000', c: m[0] === 'plaquinha' ? 'Nome do prato | o que vem nele' : MENU, s: '{arroba}' }, m[2]); }, 1); });
    function varias(l, tipo, tab, w, h, grupo, x) { l.forEach(function (m, i) { por(tipo + i, tipo, grupo, m[0], function () { var els = []; m[2].forEach(function (g, j) { els = els.concat(limpa(desenha(tab, g[0], w, h, 0, g[1]), m[1], j)); }); return peca(m[0], tipo, w, h, m[2].length, els, x); }, /Cardápio/.test(m[0])); }); }
    varias(PDFS, 'pdf', DS.a4, 1240, 1754, 'Material em PDF', { mm: [210, 297] }); varias(SL, 'slide', DS.slide, 1920, 1080, 'Apresentação', {});
    return o;
  };
  C.linhas = { POST: POST, STORY: STORY };
  return C;
})();
if (typeof module !== 'undefined') module.exports = CAT;
