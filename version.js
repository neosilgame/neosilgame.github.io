/* versão publicada: atualizar a cada mudança no site (também o ?v= nos arquivos .html) */
(function(){
"use strict";
const LOG=[
  ['2.5','25/12/2026','Corrida com itens de outros produtos na pista; Composição com posição inicial sorteada; Labirinto começando pelo Comprimido, com gotinhas nos corredores; resposta a cada acerto e erro (texto que sobe, sequência, tremida); modo de teste (?teste) também na Fusão de Ativos e na Composição.'],
  ['2.4','09/12/2026','Menu de jogos: novos ícones de Fusão de Ativos (os 4 produtos) e Labirinto da Fórmula (labirinto com a Sílvia, itens e vilão).'],
  ['2.3','09/12/2026','Menu de jogos redesenhado (Escolha a prova); abertura volta a ser a Sílvia de bicicleta com Que comecem os jogos; a Sílvia com a tocha fica no menu.'],
  ['2.2','09/12/2026','Corrida da Fórmula: ícone próprio no menu (carro com a Sílvia de capacete).'],
  ['2.1','09/12/2026','Novo jogo: Corrida da Fórmula, com jogador, pontos e ranking da loja.'],
  ['2.0','09/12/2026','Olimpíadas Neosil: novo nome do conjunto de jogos, faixa na entrada e abertura com a Sílvia correndo com a tocha; pira no campeão da rodada.'],
  ['1.9','09/12/2026','Jogo das bolhas renomeado para Fusão de Ativos; agora a primeira fase é o Neosil Attack (comprimido).'],
  ['1.8','09/12/2026','Hair Care: removido o salto alto das bolhas, principalmente depois de uma fusão.'],
  ['1.7','09/12/2026','Hair Care: as bolhas agora rolam e deslizam umas sobre as outras, em vez de grudar.'],
  ['1.6','09/12/2026','Novo jogo: Labirinto da Fórmula, com jogador, pontos e ranking da loja.'],
  ['1.5','08/12/2026','Pontos por participante e pontuação da loja; versão visível no site.'],
  ['1.4','08/12/2026','Correção: a tela antiga de nome não aparece mais ao carregar o jogo.'],
  ['1.3','08/12/2026','Abertura com a Sílvia de bicicleta, comemorações e sons.'],
  ['1.2','08/12/2026','Página inicial com as abas Entrar e Criar conta.'],
  ['1.1','08/12/2026','Ranqueada em rodada, com vários jogadores.'],
  ['1.0','08/12/2026','Acesso com e-mail corporativo, lojas e ranking por loja.']
];
window.DBV=LOG[0][0];
const css=document.createElement('style');
css.textContent='.ver{font-size:11px;color:#b8a4e8;max-width:340px;line-height:1.5;flex:none}.ver summary{cursor:pointer;list-style:none;text-decoration:underline;padding:6px}.ver summary::-webkit-details-marker{display:none}.ver ul{list-style:none;padding:0;margin:4px 0;text-align:left}.ver li{margin:4px 0}';
document.head.appendChild(css);
for(const id of ['login','stores','mode','start']){
  const box=document.querySelector(`#${id}>.in`)||document.getElementById(id);
  if(!box)continue;
  const d=document.createElement('details'),s=document.createElement('summary'),ul=document.createElement('ul');
  d.className='ver';s.textContent=`Versão ${LOG[0][0]} · atualizada em ${LOG[0][1]}`;
  for(const [n,when,what] of LOG){const li=document.createElement('li');li.textContent=`${n} (${when}): ${what}`;ul.appendChild(li)}
  d.append(s,ul);box.appendChild(d);
}
})();
