// Central Post - catálogo de modelos e montagem de carrossel. Serve no computador e no celular (não fala com a tela).
// Linha do catálogo: [desenho, esquema (e escuro, c claro, m cor da marca, p neutro), grupo, nome, linha de cima, título, apoio, {mais textos, r: 1 = só restaurante}]
var CAT = (function () {
  var C = {}, DS = typeof DZ !== 'undefined' ? DZ : require('./desenhos.js'), E = { e: 'escuro', c: 'claro', m: 'marca', p: 'painel' };
  C.FORMATOS = { post: ['Post 4:5', 1080, 1350], quadrado: ['Quadrado', 1080, 1080], story: ['Story e Reels', 1080, 1920] };
  C.TIPOS = [['post', 'Posts'], ['carrossel', 'Carrossel'], ['continuo', 'Carrossel contínuo'], ['story', 'Stories'], ['video', 'Títulos para vídeo'], ['capa', 'Capas e ícones'], ['cardapio', 'Cardápio de evento'], ['pdf', 'Material em PDF'], ['slide', 'Apresentação']];

  var POST = [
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
    ['faixa', 'e', 'Só texto', 'Faixa inclinada', 'É hoje', 'Vem que é *hoje*', 'Esperamos você.'],
    ['faixa', 'c', 'Só texto', 'Últimas vagas', 'Últimas vagas', 'Está *acabando*', 'Fale com a gente e garanta a sua.'],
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
    ['selo', 'e', 'Só texto', 'Selo redondo', 'Só esta semana', 'Peça e *ganhe*', 'Explique a regra em uma linha.'],
    ['selo', 'c', 'Só texto', 'Selo de aprovação', 'Feito aqui', 'Receita da casa', 'Do nosso jeito, do começo ao fim.'],
    ['cupom', 'e', 'Só texto', 'Cupom de desconto', 'Para você', 'Um *presente* da casa', 'Mostre este post para usar. Um por pessoa.'],
    ['cupom', 'c', 'Só texto', 'Aniversariante', 'Aniversário', 'Este mês é *seu*', 'Traga um documento com foto.', { n: 'Brinde', a: 'No mês do aniversário' }],
    ['colunas', 'e', 'Só texto', 'Comparação', '', 'Qual é o *seu*?', '', { l: ['Opção 1 | Descreva a primeira em poucas palavras.', 'Opção 2 | Descreva a segunda em poucas palavras.'] }],
    ['dia', 'e', 'Só texto', 'Data de evento', '20h', 'Nome do *evento*', 'Conte o que vai ter e como participar.'],
    ['dia', 'c', 'Só texto', 'Data de evento, claro', '19h', 'Anote na *agenda*', 'Diga o que acontece nesse dia.'],
    ['balao', 'e', 'Só texto', 'Conversa', 'Pergunta de sempre', 'A resposta é *sim*', '', { l: ['Oi! Vocês abrem hoje?', 'Abrimos sim. Vem!'] }],
    ['convite', 'e', 'Só texto', 'Convite', 'Você está convidado', 'Noite de *inauguração*', 'Confirme presença por mensagem.'],
    ['estampa', 'e', 'Só texto', 'Estampa de ícones', '', 'Do nosso jeito', 'Uma linha para explicar.'],
    ['pincelada', 'e', 'Só texto', 'Pincelada', 'Atenção', 'Hoje tem!', 'Conte o que é e até que horas vai.'],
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
    ['fotofaixa', 'e', 'Com foto', 'Faixa sobre a foto', '', 'É hoje!', 'Conte o horário e o lugar.'],
    ['fotofaixa', 'c', 'Com foto', 'Faixa clara', '', 'Chegou!', 'Já disponível.'],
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
    ['preco', 'e', 'Com foto', 'Prato com preço', '', 'Nome do *prato*', 'O que vem nele, em uma linha.', { r: 1 }],
    ['preco', 'c', 'Com foto', 'Preço, claro', '', 'Pedido da *semana*', 'Só até domingo.', { r: 1 }],
    ['preco', 'm', 'Com foto', 'Combo', '', 'Combo para dois', 'Liste o que vem no combo.', { r: 1 }],
    ['fotocardapio', 'e', 'Com foto', 'Cardápio com foto', '', 'Para *compartilhar*', '', { r: 1, c: 'Nome do prato | o que vem nele | R$ 00\nNome do prato | o que vem nele | R$ 00\nNome do prato | o que vem nele | R$ 00\nNome do prato | o que vem nele | R$ 00' }],
    ['fotocardapio', 'c', 'Com foto', 'Menu do almoço', '', 'Almoço de *hoje*', '', { r: 1, c: '# Entrada\nNome | R$ 00\n# Principal\nNome | acompanhamento | R$ 00\n# Sobremesa\nNome | R$ 00' }],
    ['fotocanto', 'm', 'Com foto', 'Direto da brasa', 'Agora', 'Saindo da brasa', 'Corre que é na hora.', { r: 1 }]
  ];

  var STORY = [
    ['placa', 'e', 'Aberto e fechado', 'Placa: aberto', '', 'Aberto', 'Hoje das 00h às 00h', {}],
    ['placa', 'c', 'Aberto e fechado', 'Placa: fechado', '', 'Fechado', 'Voltamos amanhã, às 00h', {}],
    ['placa', 'p', 'Aberto e fechado', 'Placa: voltamos já', '', 'Já volto', 'Pausa rápida. Reabrimos às 00h', {}],
    ['placa', 'm', 'Aberto e fechado', 'Placa: lotado', '', 'Lotado', 'Hoje a casa encheu. Obrigado!', {}],
    ['manifesto', 'e', 'Aberto e fechado', 'Estamos abertos', 'Agora', 'Estamos *abertos*', 'Hoje até as 00h. {endereco}'],
    ['manifesto', 'm', 'Aberto e fechado', 'Abrimos, na cor da marca', 'Bom dia', 'Pode vir, já *abrimos*', '{endereco}'],
    ['gigante', 'e', 'Aberto e fechado', 'Aberto, gigante', 'Hoje', 'Aberto', 'Das 00h às 00h'],
    ['gigante', 'c', 'Aberto e fechado', 'Fechado, gigante', 'Hoje', 'Fechado', 'A equipe também descansa. Amanhã tem mais.'],
    ['icone', 'e', 'Aberto e fechado', 'Fogo aceso', '', 'O fogo já está *aceso*', 'Abrimos às 00h', { ic: 'fogo', r: 1 }],
    ['icone', 'p', 'Aberto e fechado', 'Boa noite', '', 'Por hoje é *só*', 'Obrigado pela visita. Até amanhã.', { ic: 'lua' }],
    ['horario', 'e', 'Aberto e fechado', 'Horários da semana', '', 'Horários', '', { l: ['Segunda | Fechado', 'Terça a quinta | 00h às 00h', 'Sexta e sábado | 00h às 00h', 'Domingo | 00h às 00h'] }],
    ['horario', 'c', 'Aberto e fechado', 'Horário de feriado', '', 'Feriado', '', { ic: 'data', l: ['Véspera | 00h às 00h', 'Feriado | Fechado', 'Dia seguinte | Normal'] }],
    ['fotocheia', 'e', 'Aberto e fechado', 'Aberto com foto', 'Aberto agora', 'Sua mesa está *esperando*', 'Hoje até as 00h'],
    ['fotofaixa', 'e', 'Aberto e fechado', 'Aberto, faixa', '', 'Abrimos!', 'Hoje das 00h às 00h'],
    ['fotofaixa', 'c', 'Aberto e fechado', 'Fechado, faixa', '', 'Fechados hoje', 'Voltamos amanhã, às 00h'],
    ['dividido', 'e', 'Aberto e fechado', 'Fechado para evento', 'Aviso', 'Hoje fechados para *evento*', '', { c: 'Amanhã voltamos ao horário normal.', ic: 'gente' }],

    ['centro', 'e', 'Avisos', 'Aviso simples', 'Aviso', 'Escreva o seu *aviso*', 'Uma linha para explicar.'],
    ['centro', 'c', 'Avisos', 'Aviso claro', 'Importante', 'Mudança de *horário*', 'A partir de 00/00.'],
    ['regua', 'e', 'Avisos', 'Aviso com texto', 'Recado', 'Leia com *calma*', '', { c: 'Escreva o recado em poucas linhas. Se for longo, divida em dois stories.' }],
    ['dividido', 'c', 'Avisos', 'Novo endereço', 'Mudamos', 'Estamos em um lugar *novo*', '', { c: '{endereco}', ic: 'pino' }],
    ['dividido', 'm', 'Avisos', 'Novo telefone', 'Anote', 'Novo número', '', { c: '{telefone}', ic: 'fone' }],
    ['pincelada', 'e', 'Avisos', 'Atenção', 'Atenção', 'Só hoje!', 'Conte o que é e até que horas vai.'],
    ['pincelada', 'c', 'Avisos', 'Últimas horas', 'Corre', 'Últimas horas', 'Termina hoje, às 00h.'],
    ['cartaz', 'e', 'Avisos', 'Vaga de emprego', '', 'Estamos *contratando*', 'Escreva a vaga e como se candidatar.', { b: 'Mande seu currículo' }],
    ['cartaz', 'c', 'Avisos', 'Cartaz claro', '', 'Vem *aí*', 'Anote na agenda: 00/00'],
    ['icone', 'c', 'Avisos', 'Sem telefone', '', 'Estamos sem *telefone*', 'Fale com a gente por mensagem aqui.', { ic: 'fone' }],
    ['lista', 'e', 'Avisos', 'Como chegar', 'Como chegar', 'É *fácil*', '', { l: ['Primeira referência', 'Segunda referência', 'Onde estacionar'] }],
    ['selo', 'e', 'Avisos', 'Selo de novidade', 'Anote', 'Chegou *novidade*', 'Conte em uma linha.'],
    ['faixa', 'e', 'Avisos', 'Faixa de aviso', 'Atenção', 'Hoje *encerramos* mais cedo', 'Último pedido às 00h.'],
    ['faixa', 'c', 'Avisos', 'Faixa clara', 'Novidade', 'Agora tem *entrega*', 'Peça por mensagem.'],

    ['fototopo', 'e', 'Produtos e pratos', 'Produto do dia', 'Hoje', 'Nome do *produto*', 'O que ele tem de especial.'],
    ['fototopo', 'c', 'Produtos e pratos', 'Produto, claro', 'Novo', 'Acabou de *chegar*', 'Uma linha que dê vontade.'],
    ['fotocheia', 'm', 'Produtos e pratos', 'Foto com degradê da marca', 'Feito agora', 'Saiu *quentinho*', 'Vem buscar o seu.'],
    ['fotomoldura', 'e', 'Produtos e pratos', 'Foto com moldura', '', 'O favorito da *casa*', 'Conte por que todo mundo pede.'],
    ['fotomoldura', 'm', 'Produtos e pratos', 'Moldura na cor da marca', '', 'Você já provou?', 'Responda este story.'],
    ['preco', 'e', 'Produtos e pratos', 'Com preço', '', 'Nome do *item*', 'O que vem nele.'],
    ['preco', 'c', 'Produtos e pratos', 'Preço, claro', '', 'Oferta de *hoje*', 'Enquanto durar.'],
    ['fotocardapio', 'e', 'Produtos e pratos', 'Prato do dia', '', 'Pratos do *dia*', '', { r: 1, c: 'Nome do prato | o que vem nele | R$ 00\nNome do prato | o que vem nele | R$ 00\nNome do prato | o que vem nele | R$ 00' }],
    ['fotocardapio', 'c', 'Produtos e pratos', 'Lista de drinks', '', '*Drinks* da casa', '', { r: 1, c: 'Nome do drink | ingredientes | R$ 00\nNome do drink | ingredientes | R$ 00\nNome do drink | ingredientes | R$ 00\nNome do drink | ingredientes | R$ 00' }],
    ['fotocardapio', 'p', 'Produtos e pratos', 'Almoço executivo', '', 'Almoço *executivo*', '', { r: 1, c: '# Entrada\nNome\n# Principal\nNome | acompanhamento | R$ 00\n# Sobremesa\nNome' }],
    ['fotocirculo', 'e', 'Produtos e pratos', 'Item redondo', '', 'Escolha do *chef*', 'Uma linha sobre o preparo.', { r: 1 }],
    ['arco', 'e', 'Produtos e pratos', 'Foto em arco', '', 'Para dividir a *mesa*', 'Serve duas pessoas.', { r: 1 }],
    ['quatro', 'e', 'Produtos e pratos', 'Quatro opções', '', 'Os mais *pedidos*', 'Qual é o seu?'],
    ['duasfotos', 'e', 'Produtos e pratos', 'Entrada e principal', '', 'Comece por *aqui*', 'E termine assim.'],
    ['fotocanto', 'e', 'Produtos e pratos', 'Título grande e foto', 'Hoje', 'Direto da *brasa*', 'Até acabar.', { r: 1 }],
    ['tresfotos', 'e', 'Produtos e pratos', 'Três fotos', 'Hoje tem', 'Um *trio* para escolher', ''],

    ['convite', 'e', 'Reservas', 'Reserve sua mesa', 'Reservas', 'Sua mesa, sem *espera*', 'Chame por mensagem e escolha o horário.', { a: 'Reserve para hoje' }],
    ['convite', 'c', 'Reservas', 'Jantar a dois', 'Reservas', 'Jantar a *dois*', 'Conte para a gente se for uma data especial.', { a: '00 de mês', ic: 'coracao' }],
    ['lista', 'c', 'Reservas', 'Como reservar', 'Reservas', 'Em três *passos*', '', { l: ['Escolha dia e horário', 'Envie o pedido', 'Receba a confirmação'] }],
    ['lista', 'm', 'Reservas', 'Regras da reserva', 'Combinado', 'Antes de vir', '', { l: ['Tolerância de 00 minutos', 'Avise se mudar o número de pessoas', 'Cancelou? Conte para a gente'] }],
    ['fotobloco', 'e', 'Reservas', 'Reserva com foto', 'Reservas', 'Guarde o seu *lugar*', 'Mande uma mensagem com dia, hora e pessoas.'],
    ['fotobloco', 'c', 'Reservas', 'Últimas mesas', 'Hoje', 'Últimas *mesas*', 'Ainda dá tempo de reservar.'],
    ['figurinha', 'e', 'Reservas', 'Reserva com link', '', 'Reserve pelo *link*', 'Ponha a figurinha de link no quadro.', { ic: 'data' }],
    ['balao', 'e', 'Reservas', 'Conversa de reserva', 'Reservas', 'Simples *assim*', '', { l: ['Oi! Tem mesa para hoje?', 'Tem sim! Para quantas pessoas?', 'Quatro, às 20h', 'Fechado. Até logo!'] }],
    ['selo', 'm', 'Reservas', 'Grupos', 'Mais de 10 pessoas?', 'Reserve para *grupos*', 'A gente monta com você.'],
    ['fotolado', 'e', 'Reservas', 'O ambiente', 'Reservas', 'Um canto para *vocês*', '', { c: 'Conte como é o espaço e para quantas pessoas.' }],

    ['enquete', 'e', 'Interação', 'Enquete: sim ou não', 'Responde aí', 'Você *viria* hoje?', 'Toque para votar'],
    ['enquete', 'c', 'Interação', 'Enquete: este ou aquele', 'Qual é o seu?', 'Este ou *aquele*?', 'Toque para votar', { l: ['Este', 'Aquele'] }],
    ['enquete', 'm', 'Interação', 'Enquete: ponto da carne', 'Ponto da carne', 'Como você pede?', 'Toque para votar', { l: ['Ao ponto', 'Bem passada'], r: 1 }],
    ['enquete', 'p', 'Interação', 'Enquete: doce ou salgado', 'Responde aí', 'Doce ou *salgado*?', 'Toque para votar', { l: ['Doce', 'Salgado'] }],
    ['figurinha', 'c', 'Interação', 'Caixa de perguntas', '', 'Pergunte *qualquer* coisa', 'Ponha a caixa de perguntas no quadro.'],
    ['figurinha', 'm', 'Interação', 'Quiz', '', 'Você acerta esta?', 'Ponha a figurinha de teste no quadro.', { ic: 'estrela' }],
    ['figurinha', 'p', 'Interação', 'Música do dia', '', 'O som de *hoje*', 'Ponha a figurinha de música no quadro.', { ic: 'musica' }],
    ['pergunta', 'e', 'Interação', 'Pergunta de sempre', '', 'Aceita vale-refeição?', '', { c: 'Escreva a resposta aqui.', r: 1 }],
    ['pergunta', 'c', 'Interação', 'Mito ou verdade', '', 'Mito ou verdade?', '', { c: 'Escreva a afirmação. A resposta vem no próximo.' }],
    ['colunas', 'e', 'Interação', 'Time um ou dois', '', 'De que *time* você é?', '', { l: ['Time 1 | Descreva o primeiro.', 'Time 2 | Descreva o segundo.'] }],
    ['numero', 'e', 'Interação', 'Curiosidade', '', 'horas de preparo', 'Conte a curiosidade por trás do número.', { n: '00' }],
    ['regua', 'c', 'Interação', 'Você sabia?', 'Você sabia?', 'Quase ninguém *sabe* disso', '', { c: 'Conte uma curiosidade do seu trabalho.' }],
    ['estampa', 'e', 'Interação', 'Marque alguém', '', 'Marque quem viria com você', 'A gente reposta.'],
    ['balao', 'c', 'Interação', 'Conversa engraçada', 'Acontece', 'Quem *nunca*?', '', { l: ['Vamos dividir?', 'Vamos! Um para mim, outro para mim.'] }],

    ['cupom', 'e', 'Promoções e eventos', 'Cupom', 'Só no story', 'Mostre e *ganhe*', 'Um por pessoa. Válido no local.'],
    ['cupom', 'c', 'Promoções e eventos', 'Brinde de aniversário', 'Aniversário', 'O presente é *nosso*', 'Traga um documento com foto.', { n: 'Brinde', a: 'No mês do aniversário' }],
    ['cupom', 'm', 'Promoções e eventos', 'Dois por um', 'Hoje', 'Traga companhia', 'Escreva a regra aqui.', { n: '2 por 1' }],
    ['dia', 'e', 'Promoções e eventos', 'Data do evento', '20h', 'Nome do *evento*', 'Conte o que vai ter.'],
    ['dia', 'c', 'Promoções e eventos', 'Data, claro', '19h', 'Música ao *vivo*', 'Nome da atração.'],
    ['contagem', 'e', 'Promoções e eventos', 'Faltam 3 dias', 'Faltam', 'dias para o *grande* dia', 'Prepare a agenda.'],
    ['contagem', 'c', 'Promoções e eventos', 'Falta 1 dia', 'Falta', 'dia. É *amanhã*!', 'Últimas vagas.', { n: '1' }],
    ['contagem', 'm', 'Promoções e eventos', 'É hoje', 'Chegou', 'É hoje!', 'A partir das 00h.', { n: '0' }],
    ['fotobloco', 'm', 'Promoções e eventos', 'Evento com foto', 'Agenda', 'Nome do evento', '00 de mês, às 20h.'],
    ['fotocheia', 'c', 'Promoções e eventos', 'Evento, degradê claro', 'Neste sábado', 'Uma noite para *lembrar*', 'Garanta o seu lugar.'],
    ['manifesto', 'c', 'Promoções e eventos', 'Esquenta', 'Atenção', 'Vem coisa *boa* por aí', 'Mais detalhes amanhã.'],
    ['estampa', 'c', 'Promoções e eventos', 'Festa', '', 'Hoje é festa', 'Venha comemorar com a gente.'],
    ['gigante', 'm', 'Promoções e eventos', 'Happy hour', 'Das 00h às 00h', 'Happy hour', 'Escreva o que entra na promoção.'],
    ['arco', 'm', 'Promoções e eventos', 'Convite com foto', '', 'Você vem?', '00 de mês, às 20h'],

    ['filme', 'e', 'Bastidores e equipe', 'Bastidores', 'Bastidores', 'Antes de *abrir*', 'O que ninguém vê.'],
    ['polaroid', 'e', 'Bastidores e equipe', 'Foto da equipe', '', 'Essa *turma*', 'Quem faz acontecer.'],
    ['polaroid', 'c', 'Bastidores e equipe', 'Visita do dia', '', 'Olha quem *veio*', 'Obrigado pela visita!'],
    ['fotocirculo', 'c', 'Bastidores e equipe', 'Conheça a pessoa', '', 'Prazer, *nome*', 'O que faz e do que mais gosta.'],
    ['fotocitacao', 'e', 'Bastidores e equipe', 'Depoimento com foto', '', 'Escreva aqui o que o cliente falou.', '', { a: 'Primeiro nome' }],
    ['citacao', 'e', 'Bastidores e equipe', 'Depoimento', '', 'Escreva aqui o que o cliente falou.', '', { a: 'Primeiro nome' }],
    ['citacao', 'm', 'Bastidores e equipe', 'Avaliação', '', 'Cole aqui uma avaliação.', '', { a: 'Avaliação no Google' }],
    ['antesdepois', 'e', 'Bastidores e equipe', 'Antes e depois', '', 'Do *cru* ao pronto', '', { l: ['Antes', 'Depois'] }],

    ['icone', 'm', 'Datas', 'Obrigado', '', 'Obrigado!', 'Vocês fizeram o nosso dia.', { ic: 'coracao' }],
    ['lateral', 'e', 'Datas', 'Feliz Natal', 'Natal', 'Um Natal com mesa *cheia*', 'São os votos de toda a equipe.'],
    ['lateral', 'c', 'Datas', 'Ano novo', 'Ano novo', 'Que venha um ano *bom*', 'Obrigado por estar com a gente.'],
    ['lateral', 'p', 'Datas', 'Dia das Mães', 'Mães', 'O dia é *dela*', 'Reserve a mesa com antecedência.'],
    ['centro', 'm', 'Datas', 'Dia dos Pais', 'Dia dos Pais', 'Para o melhor pai', 'Traga o seu.'],
    ['centro', 'p', 'Datas', 'Dia dos Namorados', '12 de junho', 'Só vocês *dois*', 'Mesas limitadas.'],
    ['cartaz', 'm', 'Datas', 'Aniversário da casa', '', 'Hoje é o nosso dia', 'Obrigado por cada visita.'],
    ['dia', 'm', 'Datas', 'Salve a data', 'Anote', 'Data especial', 'Conte o que vai acontecer.']
  ];

  // carrossel: capa, meio e fim. Cada página: [desenho, esquema, textos]
  function p(d, e, o, t, s, x) { var r = { o: o, t: t, s: s }, k; for (k in x || {}) r[k] = x[k]; return [d, e, r]; }
  var CARR = [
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
  C.ESTILOS = { normal: [['cheia', 'Foto inteira'], ['topo', 'Foto em cima'], ['moldura', 'Foto com moldura'], ['lado', 'Texto ao lado'], ['polaroid', 'Polaroid'], ['bloco', 'Bloco sobre a foto']], continuo: [['faixa', 'Faixa de fotos'], ['panorama', 'Panorama'], ['colagem', 'Colagem'], ['linha', 'Linha do tempo'], ['arcos', 'Janelas em arco'], ['palavra', 'Palavra gigante'], ['onda', 'Pincelada']] };

  var VIDEO = [['barra', 'e', 'Título com barra', 'Título do *vídeo*', 'Uma linha de apoio'], ['tarja', 'e', 'Título em tarja', 'Olha como a gente faz isso', ''], ['tarja', 'c', 'Tarja, versão clara', 'Três segredos da casa', ''], ['topo', 'e', 'Título no alto', 'Espera até o *final*', ''], ['topo', 'c', 'Título no alto, claro', 'Receita da *casa*', ''], ['pincel', 'e', 'Pincelada', 'Direto ao ponto', ''], ['pincel', 'c', 'Pincelada clara', 'Hoje tem', ''], ['contorno', 'e', 'Letra com contorno', 'Olha *isso*', ''], ['legenda', 'e', 'Legenda de fala', 'Escreva aqui a frase falada', ''], ['legenda', 'c', 'Legenda clara', 'Escreva aqui a frase falada', ''], ['capitulo', 'e', 'Capítulo numerado', 'Primeiro passo', ''], ['lugar', 'e', 'Lugar', '{nome}', '{cidade}'], ['lugar', 'c', 'Lugar, claro', '{nome}', '{cidade}'], ['assina', 'e', 'Encerramento', '{arroba}', 'Siga para ver mais'], ['assina', 'c', 'Encerramento claro', '{arroba}', 'Siga para ver mais'], ['preco', 'e', 'Item com preço', 'Nome do item', '']];
  var CAPA = [['reels', 'e', 'Reels com foto', 'Título do *Reels*', '{arroba}'], ['reels', 'c', 'Reels com foto, claro', 'Título do *Reels*', '{arroba}'], ['reelsicone', 'e', 'Reels com ícone', 'Bastidores', '{nome}', 'camera'], ['reelsicone', 'c', 'Reels com ícone, claro', 'Receita', '{nome}', 'fogo'], ['reelsicone', 'm', 'Reels na cor da marca', 'Dica', '{nome}', 'estrela'], ['reelsfaixa', 'e', 'Reels com faixa', 'Episódio 1', '']];

  var MENU = '# Entrada\nNome do prato | o que vem nele\nNome do prato | o que vem nele\n# Principal\nNome do prato | o que vem nele\nNome do prato | o que vem nele\nNome do prato | o que vem nele\n# Sobremesa\nNome do doce | o que vem nele';
  // tamanhos que enchem a folha A4 sem sobra: [nome, mm]
  C.TAMANHOS = { 1: ['1 por folha (A4)', [198, 285]], 2: ['2 por folha', [140, 196]], 3: ['3 por folha (comprido)', [94, 196]], 4: ['4 por folha', [98, 140]], 8: ['8 por folha (plaquinha)', [98, 70]] };
  var CARD = [['classico', 'c', 'Clássico, claro', 4], ['classico', 'e', 'Clássico, escuro', 4], ['rupestre', 'e', 'Estampa da marca', 2], ['rupestre', 'c', 'Estampa da marca, claro', 2], ['lista', 'c', 'Topo colorido', 4], ['lista', 'e', 'Topo colorido, escuro', 2], ['minimo', 'c', 'Simples, comprido', 3], ['minimo', 'e', 'Simples, escuro', 3], ['foto', 'c', 'Com foto', 2], ['foto', 'e', 'Com foto, escuro', 2], ['classico', 'p', 'Folha inteira', 1], ['plaquinha', 'c', 'Plaquinha de mesa', 8], ['plaquinha', 'e', 'Plaquinha escura', 8]];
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
  function desenha(tab, nome, w, h, story, t) { var f = tab[nome]; if (!f) throw new Error('desenho ' + nome); var r = f(DS.area(w, h, story), t); return tab === DS.lista ? DS.legivel(r) : r; }
  function conta(n, i, w) { return { k: 't', id: 'pagina', txt: (i + 1) + '/' + n, x: w - 160, y: 30, w: 120, h: 44, tam: 25, al: 'r', va: 'm', peso: 700, tarja: 'fundo', raio: 6, e: 'escuro' }; }
  C.paginas = function (nome, tipo, w, h, pgs, story) { var els = []; pgs.forEach(function (g, i) { els = els.concat(limpa(desenha(DS.lista, g[0], w, h, story, g[2]), E[g[1]] || g[1], i)); if (pgs.length > 1) els.push(limpa([conta(pgs.length, i, w)], 'escuro', i)[0]); }); return peca(nome, tipo, w, h, pgs.length, els); };

  // carrossel contínuo: uma tela só, larga; o texto fica dentro de cada página e as fotos atravessam o corte. nf = quantas fotos
  C.continuo = function (nome, estilo, esq, textos, nf, w, h) {
    w = w || 1080; h = h || 1350; var n = textos.length, tot = n * w, X = 84, L = w - 2 * X, els = [], i, r = h / 1350, y0 = h > 1700 ? 130 : 0, T = DS.TI, F = DS.F, R = DS.R;
    function g(v) { return v * r; } function cor2(c, a) { return { k: 'b', x: -20, y: c, w: tot + 40, h: a, cor: 'destaque', sem: 5 }; }
    if (nf === undefined) nf = estilo === 'palavra' || estilo === 'onda' ? Math.max(1, n - 1) : n - 1; nf = Math.max(1, nf);
    els.push(R(0, 0, tot, h, 'fundo', { trava: 1 }));
    var passo = (tot - 0) / nf, topo, alt;
    if (estilo === 'panorama') { for (i = 0; i < nf; i++) els.push(F(Math.round(i * passo), 0, Math.ceil(passo) + 1, h)); els.push({ k: 'g', x: 0, y: h * 0.36, w: tot, h: h * 0.64, cor: 'fundo', forca: 0.95, trava: 1 }); topo = h * 0.62; }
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
    var D = { cheia: 'fotocheia', topo: 'fototopo', moldura: 'fotomoldura', lado: 'fotolado', polaroid: 'polaroid', bloco: 'fotobloco' }[o.estilo] || 'fotocheia', q = { escuro: 'e', claro: 'c', marca: 'm', painel: 'p' }[o.esq] || 'e';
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
  C.refazCardapio = function (pc, qtd, textos) { var f = [], r; pc.els.forEach(function (e) { if (e.k === 'f') f.push(e.foto); }); r = C.cardapio(pc.ger.d, pc.ger.e, qtd, textos || C.textosCardapio(pc), pc.nome); C.porFotos(r, f); ['id', 'perfil', 'legenda', 'alt'].forEach(function (k) { if (pc[k]) r[k] = pc[k]; }); return r; };

  // manual da marca: logo, cores, letras e ícones do perfil, em A4
  C.manual = function (pf) {
    var W = 1240, H = 1754, X = 110, L = W - 2 * X, T = DS.T, TI = DS.TI, R = DS.R, c = pf.cores, els = [], ft = pf.fontes;
    function pg(n, esq, l) { els = els.concat(limpa([R(0, 0, W, H, 'fundo', { trava: 1 })].concat(l), esq, n)); }
    function cab(t) { return [TI(t, X, 110, L, 120, 92), R(X, 250, 140, 8, 'destaque')]; }
    pg(0, 'escuro', [{ k: 'o', x: 0, y: 0, w: W, h: H, passo: 230, op: 0.07, cor: 'texto', trava: 1 }, DS.L(X, 560, L, 220, 'c'), TI('Manual da marca', X, 880, L, 150, 110, { al: 'c', va: 'm' }), T('apoio', '{frase}', X, 1050, L, 100, 36, { al: 'c', cor: 'apoio' }), T('rodape', '{site}', X, H - 170, L, 50, 26, { al: 'c', cor: 'apoio' })]);
    var l = cab('Logo'); ['escuro', 'claro', 'marca'].forEach(function (e, i) { var y = 340 + i * 400; l.push(R(X, y, L, 340, 'fundo', { e: e, raio: 16 }), R(X, y, L, 340, 'linha', { raio: 16, contorno: 2 }), { k: 'l', x: X + 200, y: y + 90, w: L - 400, h: 160, al: 'c', e: e }); }); l.push(T('nota', 'Deixe em volta da logo um espaço livre do tamanho de metade da altura dela. Não estique, não incline e não troque as cores.', X, 1540, L, 120, 28, { cor: 'apoio' })); pg(1, 'claro', l);
    l = cab('Cores'); [['escuro', 'Escura', 'Fundo e texto'], ['claro', 'Clara', 'Fundo e texto'], ['destaque', 'Destaque', 'Uma palavra, uma faixa ou um botão por arte'], ['apoio', 'Segunda cor', 'Detalhes pequenos']].forEach(function (k, i) { var y = 340 + i * 320, h = c[k[0]]; l.push(R(X, y, 420, 260, h, { raio: 16 }), R(X, y, 420, 260, 'linha', { raio: 16, contorno: 2 }), T('nome', k[1], X + 480, y + 20, L - 480, 60, 42, { peso: 700 }), T('codigo', h + '   RGB ' + [1, 3, 5].map(function (n) { return parseInt(h.substr(n, 2), 16); }).join(', '), X + 480, y + 90, L - 480, 50, 30), T('uso', k[2], X + 480, y + 150, L - 480, 90, 28, { cor: 'apoio' })); }); pg(2, 'claro', l);
    pg(3, 'claro', cab('Letras').concat([T('r1', 'Títulos: ' + ft.titulo.familia, X, 340, L, 50, 30, { peso: 700, cor: 'tinta' }), TI('Aa Bb Cc 123', X, 400, L, 230, 200), TI('Uma frase com *destaque*', X, 650, L, 160, 110), R(X, 860, L, 2, 'linha'), T('r2', 'Textos: ' + ft.texto.familia, X, 910, L, 50, 30, { peso: 700, cor: 'tinta' }), T('a2', 'Aa Bb Cc 123', X, 970, L, 180, 130), T('p2', 'Texto corrido usa esta letra, em frases curtas. Títulos ficam com a outra, sempre maiores que o texto, com só uma palavra em destaque.', X, 1170, L, 220, 36)]));
    l = cab('Ícones'); (pf.icones.length ? pf.icones : ['estrela', 'coracao', 'data', 'pino', 'fone', 'camera']).slice(0, 25).forEach(function (n, i) { l.push(DS.I(n, X + 20 + (i % 5) * 206, 350 + Math.floor(i / 5) * 210, 140, i % 2 ? 'texto' : 'tinta')); }); l.push(T('nota', 'Traço único, sem preenchimento, numa cor só.', X, 1450, L, 60, 28, { cor: 'apoio' }), DS.L(X, H - 200, L, 80, 'c')); pg(4, 'claro', l);
    return C.preencher(peca('Manual da marca', 'pdf', W, H, 5, els, { mm: [210, 297] }), pf);
  };

  // ---------- lista completa ----------
  C.todos = function (perfil) {
    var o = [], rest = !perfil || perfil.ramo === 'restaurante'; function por(id, tipo, grupo, nome, fn, r) { if (r && !rest) return; o.push({ id: id, tipo: tipo, grupo: grupo, nome: nome, criar: fn }); }
    function simples(l, tipo, w, h, st) { l.forEach(function (m, i) { var x = m[7] || {}; por(tipo + i, tipo, m[2], m[3], function () { var t = { o: m[4], t: m[5], s: m[6] }, k; for (k in x) t[k] = x[k]; return peca(m[3], tipo, w, h, 1, limpa(desenha(DS.lista, m[0], w, h, st, t), E[m[1]], 0)); }, x.r); }); }
    simples(POST, 'post', 1080, 1350, 0);
    CARR.forEach(function (m, i) { por('carr' + i, 'carrossel', 'Carrossel', m[0], function () { return C.paginas(m[0], 'carrossel', 1080, 1350, m[1], 0); }, m[2]); });
    CONT.forEach(function (m, i) { por('cont' + i, 'continuo', 'Carrossel contínuo', m[0], function () { return C.continuo(m[0], m[1], m[2], m[3]); }); });
    simples(STORY, 'story', 1080, 1920, 1);
    VIDEO.forEach(function (m, i) { por('video' + i, 'video', 'Títulos para vídeo', m[2], function () { return peca(m[2], 'video', 1080, 1920, 1, limpa(desenha(DS.video, m[0], 1080, 1920, 1, { t: m[3], s: m[4] }), E[m[1]], 0), { vazado: 1 }); }); });
    CAPA.forEach(function (m, i) { por('capa' + i, 'capa', 'Capas de Reels', m[2], function () { return peca(m[2], 'capa', 1080, 1920, 1, limpa(desenha(DS.capa, m[0], 1080, 1920, 1, { t: m[3], s: m[4], ic: m[5] }), E[m[1]], 0)); }); });
    var IC = typeof ICONES !== 'undefined' ? ICONES : require('./icones.js'), pref = perfil && perfil.icones || [], nomes = pref.concat(Object.keys(IC).filter(function (k) { return pref.indexOf(k) < 0 && ['seta', 'certo', 'xis', 'aspas'].indexOf(k) < 0; }));
    nomes.forEach(function (k, i) { if (IC[k]) por('dest_' + k, 'capa', 'Ícones de destaque', IC[k].n, function () { return peca('Destaque: ' + IC[k].n, 'capa', 1080, 1080, 1, limpa(desenha(DS.capa, i % 2 ? 'destaque2' : 'destaque', 1080, 1080, 0, { ic: k }), 'escuro', 0)); }); });
    CARD.forEach(function (m, i) { por('card' + i, 'cardapio', 'Cardápio de evento', m[2], function () { return C.cardapio(m[0], E[m[1]], m[3], { t: m[0] === 'plaquinha' ? '' : 'Nome do evento', a: '00 de mês de 0000', c: m[0] === 'plaquinha' ? 'Nome do prato | o que vem nele' : MENU, s: '{arroba}' }, m[2]); }, 1); });
    function varias(l, tipo, tab, w, h, grupo, x) { l.forEach(function (m, i) { por(tipo + i, tipo, grupo, m[0], function () { var els = []; m[2].forEach(function (g, j) { els = els.concat(limpa(desenha(tab, g[0], w, h, 0, g[1]), m[1], j)); }); return peca(m[0], tipo, w, h, m[2].length, els, x); }, /Cardápio/.test(m[0])); }); }
    varias(PDFS, 'pdf', DS.a4, 1240, 1754, 'Material em PDF', { mm: [210, 297] }); varias(SL, 'slide', DS.slide, 1920, 1080, 'Apresentação', {});
    return o;
  };
  C.linhas = { POST: POST, STORY: STORY };
  return C;
})();
if (typeof module !== 'undefined') module.exports = CAT;
