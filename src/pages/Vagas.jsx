import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../contexts/AuthContext';
import { ArrowLeft, CheckCircle2, XCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Vagas() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [game, setGame] = useState(null);
  const [roster, setRoster] = useState([]);
  
  const posicoesDisponiveis = [
    { id: 'GOL', label: 'Goleiro', limite: 2, icon: '🧤', cor: '#3b82f6' },
    { id: 'LAT', label: 'Laterais', limite: 4, icon: '🏃', cor: '#f59e0b' },
    { id: 'ZAG', label: 'Zagueiros', limite: 4, icon: '🛡️', cor: '#64748b' },
    { id: 'VOL', label: 'Volantes', limite: 4, icon: '⚙️', cor: '#8b5cf6' },
    { id: 'MEI', label: 'Meias', limite: 4, icon: '🎯', cor: '#10b981' },
    { id: 'AT', label: 'Atacantes', limite: 4, icon: '⚡', cor: '#ef4444' }
  ];

  useEffect(() => {
    fetchActiveGame();
    
    // Inscreve para atualizações em tempo real no Roster
    const subscription = supabase
      .channel('public:game_rosters')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_rosters' }, payload => {
        fetchRoster(game?.id);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(subscription);
    };
  }, [game?.id]);

  const fetchActiveGame = async () => {
    try {
      const { data: games, error } = await supabase
        .from('games')
        .select('*')
        .eq('status', 'agendado')
        .order('data_jogo', { ascending: true })
        .limit(1);

      if (error) throw error;
      
      if (games && games.length > 0) {
        setGame(games[0]);
        await fetchRoster(games[0].id);
      }
    } catch (err) {
      console.error('Erro ao buscar jogo:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchRoster = async (gameId) => {
    if (!gameId) return;
    try {
      const { data, error } = await supabase
        .from('game_rosters')
        .select(`
          *,
          profiles:profile_id (nome, apelido, foto_url, categoria)
        `)
        .eq('game_id', gameId);

      if (error) throw error;
      setRoster(data || []);
    } catch (err) {
      console.error('Erro ao buscar inscritos:', err.message);
    }
  };

  const handleConfirm = async (posId) => {
    try {
      const { error } = await supabase
        .from('game_rosters')
        .upsert({
          game_id: game.id,
          profile_id: profile.id,
          status_presenca: 'confirmado',
          posicao_jogada: posId
        }, { onConflict: 'game_id, profile_id' });

      if (error) throw error;
      await fetchRoster(game.id);
    } catch (error) {
      alert('Erro ao confirmar: ' + error.message);
    }
  };

  const handleDesist = async () => {
    try {
      const { error } = await supabase
        .from('game_rosters')
        .upsert({
          game_id: game.id,
          profile_id: profile.id,
          status_presenca: 'desistente_prazo'
        }, { onConflict: 'game_id, profile_id' });

      if (error) throw error;
      await fetchRoster(game.id);
    } catch (error) {
      alert('Erro ao desistir: ' + error.message);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}>Carregando jogo...</div>;

  if (!game) {
    return (
      <div style={{ maxWidth: '600px', margin: '0 auto', padding: '40px 20px', textAlign: 'center' }}>
        <button onClick={() => navigate('/')} className="btn btn-outline" style={{ marginBottom: '20px' }}>
          <ArrowLeft size={16} /> Voltar
        </button>
        <h2 className="title-bebas" style={{ fontSize: '2rem', color: 'var(--text-muted)' }}>Nenhum Racha Agendado</h2>
      </div>
    );
  }

  // Verifica o status do jogador atual
  const meuStatus = roster.find(r => r.profile_id === profile.id);

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px', paddingBottom: '80px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <button onClick={() => navigate('/')} className="btn btn-outline" style={{ padding: '8px', borderRadius: '50%' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="title-main" style={{ fontSize: '1.5rem', color: 'var(--text-main)', lineHeight: 1 }}>Racha ao Vivo</h1>
          <div style={{ fontSize: '0.85rem', color: 'var(--accent)', fontWeight: 'bold' }}>
            {new Date(game.data_jogo).toLocaleDateString('pt-BR')}
          </div>
        </div>
      </div>

      {/* Painel de Status Pessoal */}
      <div className="glass-panel" style={{ padding: '20px', marginBottom: '24px', border: meuStatus?.status_presenca === 'confirmado' ? '1px solid var(--success)' : '1px solid var(--border-color)' }}>
        <h3 style={{ fontSize: '1rem', color: 'var(--text-muted)', marginBottom: '12px' }}>Seu Status</h3>
        
        {meuStatus?.status_presenca === 'confirmado' ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success)', fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '16px' }}>
              <CheckCircle2 size={24} /> Presença Confirmada!
            </div>
            <button onClick={handleDesist} className="btn btn-outline" style={{ width: '100%', borderColor: 'var(--error)', color: 'var(--error)' }}>
              <XCircle size={18} /> Desistir (Retirar nome)
            </button>
          </div>
        ) : meuStatus?.status_presenca?.startsWith('desistente') ? (
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--error)', fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '16px' }}>
              <XCircle size={24} /> Você desistiu
            </div>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Escolha uma posição abaixo caso queira voltar.</p>
          </div>
        ) : (
          <p style={{ color: 'var(--text-main)', fontSize: '0.95rem' }}>
            Você ainda não confirmou. Escolha uma posição abaixo.
          </p>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
        {posicoesDisponiveis.map(pos => {
          const inscritosNaPosicao = roster.filter(r => r.posicao_jogada === pos.id && r.status_presenca === 'confirmado');
          const isFull = inscritosNaPosicao.length >= pos.limite;
          
          return (
            <div key={pos.id} className="glass-panel" style={{ overflow: 'hidden' }}>
              <div style={{ background: `linear-gradient(90deg, ${pos.cor}22, transparent)`, padding: '16px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '20px' }}>{pos.icon}</span>
                  <span style={{ fontWeight: 'bold', color: pos.cor }}>{pos.label}</span>
                </div>
                <div style={{ fontSize: '0.85rem', fontWeight: 'bold', color: isFull ? 'var(--error)' : 'var(--text-muted)' }}>
                  {inscritosNaPosicao.length} / {pos.limite}
                </div>
              </div>
              
              <div style={{ padding: '16px' }}>
                {inscritosNaPosicao.length === 0 ? (
                  <div style={{ fontSize: '0.85rem', color: 'rgba(255,255,255,0.3)', fontStyle: 'italic', padding: '8px 0' }}>Ninguém confirmado ainda.</div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {inscritosNaPosicao.map(inscrito => (
                      <div key={inscrito.id} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                        {inscrito.profiles.foto_url ? (
                          <img src={inscrito.profiles.foto_url} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                        ) : (
                          <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'var(--primary-dark)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold' }}>
                            {inscrito.profiles.nome.charAt(0)}
                          </div>
                        )}
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '0.95rem', fontWeight: '600' }}>{inscrito.profiles.apelido || inscrito.profiles.nome}</div>
                          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>{inscrito.profiles.categoria}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                
                {meuStatus?.status_presenca !== 'confirmado' && (
                  <button 
                    onClick={() => handleConfirm(pos.id)}
                    disabled={isFull}
                    className={`btn ${isFull ? 'btn-outline' : 'btn-primary'}`} 
                    style={{ width: '100%', marginTop: '16px', padding: '8px', fontSize: '0.9rem' }}
                  >
                    {isFull ? 'Vagas Esgotadas' : `Confirmar como ${pos.label}`}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

    </div>
  );
}
