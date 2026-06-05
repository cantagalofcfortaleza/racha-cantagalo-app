import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Play, Square, Goal, Hand } from 'lucide-react';

export default function Sumula() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [game, setGame] = useState(null);
  const [roster, setRoster] = useState([]);
  const [events, setEvents] = useState([]);
  
  useEffect(() => {
    fetchGameData();
    
    // Inscreve para atualizações em tempo real (Roster e Eventos)
    const channel = supabase.channel(`game_${id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_rosters', filter: `game_id=eq.${id}` }, () => fetchRoster())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'game_events', filter: `game_id=eq.${id}` }, () => fetchEvents())
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [id]);

  const fetchGameData = async () => {
    try {
      const { data, error } = await supabase.from('games').select('*').eq('id', id).single();
      if (error) throw error;
      setGame(data);
      await fetchRoster();
      await fetchEvents();
    } catch (error) {
      alert('Erro ao buscar jogo: ' + error.message);
      navigate('/admin');
    } finally {
      setLoading(false);
    }
  };

  const fetchRoster = async () => {
    const { data } = await supabase
      .from('game_rosters')
      .select(`*, profiles:profile_id (nome, apelido, foto_url, categoria)`)
      .eq('game_id', id)
      .eq('status_presenca', 'confirmado');
    setRoster(data || []);
  };

  const fetchEvents = async () => {
    const { data } = await supabase
      .from('game_events')
      .select('*')
      .eq('game_id', id);
    setEvents(data || []);
  };

  const handleUpdateStatus = async (newStatus) => {
    if (newStatus === 'finalizado' && !window.confirm('Tem certeza que deseja encerrar a partida? As estatísticas serão congeladas.')) return;
    
    try {
      const { error } = await supabase.from('games').update({ status: newStatus }).eq('id', id);
      if (error) throw error;
      setGame({ ...game, status: newStatus });
    } catch (error) {
      alert('Erro ao atualizar status: ' + error.message);
    }
  };

  const updatePlacar = async (time, incremento) => {
    const campo = `placar_${time}`;
    const novoValor = Math.max(0, game[campo] + incremento);
    try {
      await supabase.from('games').update({ [campo]: novoValor }).eq('id', id);
      setGame({ ...game, [campo]: novoValor });
    } catch (error) {
      console.error(error);
    }
  };

  const setTeam = async (rosterId, team) => {
    try {
      await supabase.from('game_rosters').update({ time: team }).eq('id', rosterId);
      setRoster(roster.map(r => r.id === rosterId ? { ...r, time: team } : r));
    } catch (error) {
      console.error(error);
    }
  };

  const addEvent = async (profileId, tipoEvento) => {
    try {
      const { error } = await supabase.from('game_events').insert({
        game_id: id,
        profile_id: profileId,
        tipo_evento: tipoEvento
      });
      if (error) throw error;
      await fetchEvents(); // Refresh immediately
    } catch (error) {
      console.error(error);
    }
  };

  const getPlayerStats = (profileId) => {
    const pEvents = events.filter(e => e.profile_id === profileId);
    return {
      gols: pEvents.filter(e => e.tipo_evento === 'gol').length,
      assist: pEvents.filter(e => e.tipo_evento === 'assistencia').length,
      ca: pEvents.filter(e => e.tipo_evento === 'cartao_amarelo').length,
      cz: pEvents.filter(e => e.tipo_evento === 'cartao_azul').length,
    };
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}>Carregando súmula...</div>;

  const timeBranco = roster.filter(r => r.time === 'branco');
  const timeAmarelo = roster.filter(r => r.time === 'amarelo');
  const semTime = roster.filter(r => !r.time);

  // Componente interno para renderizar jogador
  const PlayerRow = ({ r }) => {
    const stats = getPlayerStats(r.profile_id);
    
    return (
      <div style={{ display: 'flex', flexDirection: 'column', padding: '12px', background: 'rgba(255,255,255,0.05)', borderRadius: '8px', marginBottom: '8px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontWeight: 'bold' }}>{r.profiles.apelido || r.profiles.nome}</span>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{r.posicao_jogada}</div>
          </div>
          
          {/* Se está agendado, mostra botão de remover do time */}
          {game.status === 'agendado' && r.time && (
            <button onClick={() => setTeam(r.id, null)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}>✖ Tirar</button>
          )}

          {/* Se está agendado, mostra botão de adicionar aos times (Apenas se não tiver time) */}
          {game.status === 'agendado' && !r.time && (
            <div style={{ display: 'flex', gap: '4px' }}>
              <button onClick={() => setTeam(r.id, 'branco')} className="btn" style={{ padding: '6px 10px', fontSize: '0.7rem', background: 'white', color: 'black' }}>Branco</button>
              <button onClick={() => setTeam(r.id, 'amarelo')} className="btn" style={{ padding: '6px 10px', fontSize: '0.7rem', background: 'var(--accent)', color: 'black' }}>Amarelo</button>
            </div>
          )}

          {/* Exibir Status (Gols, Assist, etc) na visualização ou no jogo */}
          {game.status !== 'agendado' && (
            <div style={{ display: 'flex', gap: '8px', fontSize: '0.85rem', fontWeight: 'bold' }}>
              {stats.gols > 0 && <span style={{ color: 'white' }}>⚽ {stats.gols}</span>}
              {stats.assist > 0 && <span style={{ color: 'var(--primary-light)' }}>👟 {stats.assist}</span>}
              {stats.ca > 0 && <span style={{ color: 'var(--warning)' }}>🟨 {stats.ca}</span>}
              {stats.cz > 0 && <span style={{ color: '#3b82f6' }}>🟦 {stats.cz}</span>}
            </div>
          )}
        </div>

        {/* Botões de Ação (Apenas quando jogo em andamento) */}
        {game.status === 'em_andamento' && r.time && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '12px', paddingTop: '12px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
            <button onClick={() => addEvent(r.profile_id, 'gol')} className="btn btn-outline" style={{ flex: 1, padding: '4px', fontSize: '0.7rem' }}>⚽ Gol</button>
            <button onClick={() => addEvent(r.profile_id, 'assistencia')} className="btn btn-outline" style={{ flex: 1, padding: '4px', fontSize: '0.7rem' }}>👟 Assist.</button>
            <button onClick={() => addEvent(r.profile_id, 'cartao_amarelo')} className="btn btn-outline" style={{ flex: 1, padding: '4px', fontSize: '0.7rem', color: 'var(--warning)', borderColor: 'var(--warning)' }}>🟨 CA</button>
            <button onClick={() => addEvent(r.profile_id, 'cartao_azul')} className="btn btn-outline" style={{ flex: 1, padding: '4px', fontSize: '0.7rem', color: '#3b82f6', borderColor: '#3b82f6' }}>🟦 CZ</button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '20px', paddingBottom: '100px' }}>
      
      {/* HEADER SÚMULA */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <button onClick={() => navigate('/admin')} className="btn btn-outline" style={{ padding: '8px', borderRadius: '50%' }}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="title-bebas" style={{ fontSize: '2.5rem', color: 'var(--accent)', lineHeight: 1 }}>SÚMULA #{game.numero}</h1>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>{new Date(game.data_jogo).toLocaleDateString('pt-BR')}</div>
          </div>
        </div>

        {game.status === 'agendado' && (
          <button onClick={() => handleUpdateStatus('em_andamento')} className="btn btn-primary">
            <Play size={18}/> Iniciar Partida
          </button>
        )}
        {game.status === 'em_andamento' && (
          <button onClick={() => handleUpdateStatus('finalizado')} className="btn" style={{ background: 'var(--error)', color: 'white' }}>
            <Square size={18}/> Encerrar Partida
          </button>
        )}
        {game.status === 'finalizado' && (
          <div style={{ color: 'var(--error)', fontWeight: 'bold' }}>PARTIDA ENCERRADA</div>
        )}
      </div>

      {/* PLACAR COLETIVO */}
      {game.status !== 'agendado' && (
        <div className="glass-panel" style={{ padding: '30px', marginBottom: '32px', display: 'flex', justifyContent: 'space-around', alignItems: 'center' }}>
          
          <div style={{ textAlign: 'center', flex: 1 }}>
            <h3 style={{ fontSize: '1.5rem', color: 'white', marginBottom: '16px' }}>TIME BRANCO</h3>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
              <button onClick={() => updatePlacar('branco', -1)} disabled={game.status === 'finalizado'} className="btn btn-outline" style={{ width: '50px', height: '50px', padding: 0 }}>-</button>
              <span className="title-bebas" style={{ fontSize: '5rem', width: '80px' }}>{game.placar_branco}</span>
              <button onClick={() => updatePlacar('branco', 1)} disabled={game.status === 'finalizado'} className="btn btn-outline" style={{ width: '50px', height: '50px', padding: 0 }}>+</button>
            </div>
          </div>

          <div className="title-bebas" style={{ fontSize: '2rem', color: 'var(--text-muted)', padding: '0 40px' }}>X</div>

          <div style={{ textAlign: 'center', flex: 1 }}>
            <h3 style={{ fontSize: '1.5rem', color: 'var(--accent)', marginBottom: '16px' }}>TIME AMARELO</h3>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '20px' }}>
              <button onClick={() => updatePlacar('amarelo', -1)} disabled={game.status === 'finalizado'} className="btn btn-outline" style={{ width: '50px', height: '50px', padding: 0 }}>-</button>
              <span className="title-bebas" style={{ fontSize: '5rem', width: '80px', color: 'var(--accent)' }}>{game.placar_amarelo}</span>
              <button onClick={() => updatePlacar('amarelo', 1)} disabled={game.status === 'finalizado'} className="btn btn-outline" style={{ width: '50px', height: '50px', padding: 0 }}>+</button>
            </div>
          </div>

        </div>
      )}

      {/* ESCALAÇÃO E ESTATÍSTICAS */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px' }}>
        
        {/* TIME BRANCO */}
        <div className="glass-panel" style={{ padding: '20px', borderTop: '4px solid white' }}>
          <h3 style={{ textAlign: 'center', marginBottom: '24px', color: 'white', fontSize: '1.2rem' }}>TIME BRANCO ({timeBranco.length})</h3>
          <div>{timeBranco.map(r => <PlayerRow key={r.id} r={r} />)}</div>
        </div>

        {/* SEM TIME (NO AGUARDO) */}
        {semTime.length > 0 || game.status === 'agendado' ? (
          <div className="glass-panel" style={{ padding: '20px', borderTop: '4px solid var(--border-color)', background: 'rgba(220, 38, 38, 0.05)' }}>
            <h3 style={{ textAlign: 'center', marginBottom: '24px', color: 'var(--text-muted)', fontSize: '1.2rem' }}>NÃO ESCALADOS ({semTime.length})</h3>
            <div>{semTime.map(r => <PlayerRow key={r.id} r={r} />)}</div>
          </div>
        ) : (
          <div style={{ textAlign: 'center', color: 'var(--text-muted)', paddingTop: '40px' }}>Todos jogadores escalados</div>
        )}

        {/* TIME AMARELO */}
        <div className="glass-panel" style={{ padding: '20px', borderTop: '4px solid var(--accent)' }}>
          <h3 style={{ textAlign: 'center', marginBottom: '24px', color: 'var(--accent)', fontSize: '1.2rem' }}>TIME AMARELO ({timeAmarelo.length})</h3>
          <div>{timeAmarelo.map(r => <PlayerRow key={r.id} r={r} />)}</div>
        </div>

      </div>

    </div>
  );
}
