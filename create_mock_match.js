import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';

Object.assign(global, { WebSocket });

const SUPABASE_URL = 'https://mtikqbdypgsryoxbqcea.supabase.co';
const SUPABASE_SERVICE_KEY = 'sb_secret_Bslhb5l0ngrRhXqkrcV8-w_kyaBMTi-';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function createMockMatch() {
  console.log('Criando partida de exemplo...');
  
  try {
    // 1. Criar o jogo
    const { data: game, error: gameError } = await supabase
      .from('games')
      .insert({
        numero: 999, // Jogo de Exemplo
        data_jogo: new Date().toISOString().split('T')[0],
        status: 'em_andamento',
        placar_branco: 3,
        placar_amarelo: 2
      })
      .select()
      .single();

    if (gameError) throw gameError;
    console.log(`Jogo #${game.id} criado.`);

    // 2. Buscar 14 jogadores aleatórios para colocar no jogo
    const { data: profiles, error: profError } = await supabase
      .from('profiles')
      .select('id, nome, posicoes')
      .limit(14);
      
    if (profError) throw profError;

    // 3. Dividir os jogadores e inscrever na partida
    const rosters = profiles.map((p, index) => {
      let time = null;
      if (index < 6) time = 'branco';
      else if (index < 12) time = 'amarelo';
      
      const pos = p.posicoes && p.posicoes.length > 0 ? p.posicoes[0] : 'MEI';

      return {
        game_id: game.id,
        profile_id: p.id,
        status_presenca: 'confirmado',
        time: time,
        posicao_jogada: pos
      };
    });

    const { error: rosterError } = await supabase.from('game_rosters').insert(rosters);
    if (rosterError) throw rosterError;
    console.log(`14 jogadores escalados (6 no Branco, 6 no Amarelo, 2 aguardando).`);

    // 4. Gerar Eventos Aleatórios
    const timeBranco = rosters.filter(r => r.time === 'branco');
    const timeAmarelo = rosters.filter(r => r.time === 'amarelo');

    const eventos = [];
    
    // 3 Gols para o Branco
    eventos.push({ game_id: game.id, profile_id: timeBranco[1].profile_id, tipo_evento: 'gol' });
    eventos.push({ game_id: game.id, profile_id: timeBranco[1].profile_id, tipo_evento: 'gol' }); // Artilheiro
    eventos.push({ game_id: game.id, profile_id: timeBranco[2].profile_id, tipo_evento: 'assistencia' });
    
    eventos.push({ game_id: game.id, profile_id: timeBranco[3].profile_id, tipo_evento: 'gol' });
    
    // 2 Gols para o Amarelo
    eventos.push({ game_id: game.id, profile_id: timeAmarelo[0].profile_id, tipo_evento: 'gol' });
    eventos.push({ game_id: game.id, profile_id: timeAmarelo[2].profile_id, tipo_evento: 'assistencia' });
    eventos.push({ game_id: game.id, profile_id: timeAmarelo[4].profile_id, tipo_evento: 'gol' });

    // Cartões
    eventos.push({ game_id: game.id, profile_id: timeBranco[4].profile_id, tipo_evento: 'cartao_amarelo' });
    eventos.push({ game_id: game.id, profile_id: timeAmarelo[5].profile_id, tipo_evento: 'cartao_azul' });

    const { error: eventError } = await supabase.from('game_events').insert(eventos);
    if (eventError) throw eventError;

    console.log('✅ Partida de Exemplo Gerada! Gols e Cartões adicionados.');
    console.log(`Acesse: http://localhost:5173/admin/sumula/${game.id}`);
    
  } catch (error) {
    console.error('Erro geral:', error);
  }
}

createMockMatch();
