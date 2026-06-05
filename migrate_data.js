import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import WebSocket from 'ws';

Object.assign(global, { WebSocket });

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ==========================================
// CONFIGURAÇÃO
// Preencha com as chaves do seu Supabase
// (Atenção: Use a chave SERVICE_ROLE para ter permissão de criar usuários)
// ==========================================

const SUPABASE_URL = 'https://mtikqbdypgsryoxbqcea.supabase.co';
const SUPABASE_SERVICE_KEY = 'sb_secret_Bslhb5l0ngrRhXqkrcV8-w_kyaBMTi-';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false },
  global: { WebSocket }
});

const JSON_FILE_PATH = path.join(__dirname, '../canta-galo-backup-corrigido.json');

async function migrateData() {
  console.log('Iniciando migração de dados...');

  if (!fs.existsSync(JSON_FILE_PATH)) {
    console.error('Arquivo JSON não encontrado no caminho:', JSON_FILE_PATH);
    return;
  }

  const data = JSON.parse(fs.readFileSync(JSON_FILE_PATH, 'utf-8'));
  const players = data.players || [];

  console.log(`Encontrados ${players.length} jogadores no backup.`);

  for (const player of players) {
    try {
      console.log(`Migrando jogador: ${player.name} (ID: ${player.id})`);

      // 1. Criar usuário no Auth
      // O Supabase exige e-mail válido. Vamos criar um e-mail fictício.
      const fakeEmail = `atleta${player.id}@rachacantagalo.com.br`;

      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: fakeEmail,
        password: 'senha_padrao_123',
        email_confirm: true,
        user_metadata: {
          nome: player.name,
          cpf: `00000000${player.id}`.slice(-11) // Mock CPF se não tiver
        }
      });

      if (authError) {
        console.error(`Erro ao criar Auth para ${player.name}:`, authError.message);
        continue;
      }

      const userId = authData.user.id;

      // O Trigger do banco criou o profile, vamos atualizá-lo
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          posicoes: player.posicoes || ['MEI'],
          categoria: player.mensalista ? 'mensalista' : 'diarista',
          status: 'aprovado'
        })
        .eq('id', userId);

      if (profileError) {
        console.error(`Erro ao atualizar Profile de ${player.name}:`, profileError.message);
      }

      // 2. Inserir Estatísticas
      const stats = player.stats || {};
      const { error: statsError } = await supabase
        .from('player_statistics')
        .insert({
          profile_id: userId,
          jogos: stats.jogos || 0,
          vitorias: stats.vitorias || 0,
          empates: stats.empates || 0,
          derrotas: stats.derrotas || 0,
          gols: stats.gols || 0,
          assistencias: stats.assistencias || 0,
          gols_tomados: stats.golsTomados || 0,
          pontos: stats.pontos || 0,
          pontos_goleiro: stats.pontosGoleiro || 0
        });

      if (statsError) {
        console.error(`Erro ao inserir Stats de ${player.name}:`, statsError.message);
      }

      console.log(`✅ ${player.name} migrado com sucesso.`);

    } catch (err) {
      console.error(`Erro inesperado no jogador ${player.name}:`, err);
    }
  }

  console.log('Migração finalizada!');
}

migrateData();
