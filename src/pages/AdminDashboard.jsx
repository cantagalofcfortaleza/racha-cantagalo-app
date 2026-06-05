import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, PlusCircle, Calendar, Users, Trophy } from 'lucide-react';

export default function AdminDashboard() {
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchGames();
  }, []);

  const fetchGames = async () => {
    try {
      const { data, error } = await supabase
        .from('games')
        .select(`
          *,
          game_rosters (count)
        `)
        .order('data_jogo', { ascending: false });

      if (error) throw error;
      setGames(data || []);
    } catch (err) {
      console.error('Erro ao buscar jogos:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateGame = async () => {
    setCreating(true);
    try {
      // Pega o número do último jogo para incrementar
      const num = games.length > 0 ? (games[0].numero || 0) + 1 : 1;
      
      // Cria o jogo para o próximo domingo (ou uma data padrão para edição)
      const nextDate = new Date();
      nextDate.setDate(nextDate.getDate() + (7 - nextDate.getDay())); // Próximo domingo
      
      const { data, error } = await supabase
        .from('games')
        .insert({
          numero: num,
          data_jogo: nextDate.toISOString().split('T')[0],
          status: 'agendado'
        })
        .select()
        .single();

      if (error) throw error;
      
      // Redireciona direto pra súmula do jogo novo
      navigate(`/admin/sumula/${data.id}`);
    } catch (err) {
      alert('Erro ao criar jogo: ' + err.message);
    } finally {
      setCreating(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}>Carregando painel...</div>;

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <button onClick={() => navigate('/')} className="btn btn-outline" style={{ padding: '8px', borderRadius: '50%' }}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="title-main" style={{ fontSize: '1.8rem', color: 'var(--accent)', lineHeight: 1 }}>Painel Administrativo</h1>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Gerenciamento de Jogos e Súmulas</div>
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '32px', textAlign: 'center', marginBottom: '32px' }}>
        <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'rgba(251, 191, 36, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', color: 'var(--accent)' }}>
          <Trophy size={32} />
        </div>
        <h2 className="title-bebas" style={{ fontSize: '1.5rem', marginBottom: '8px' }}>Iniciar Nova Rodada</h2>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.9rem', maxWidth: '400px', margin: '0 auto 24px' }}>
          Crie um novo jogo para abrir as vagas. Os jogadores poderão confirmar presença imediatamente pelo aplicativo.
        </p>
        <button onClick={handleCreateGame} disabled={creating} className="btn" style={{ background: 'var(--accent)', color: 'black' }}>
          <PlusCircle size={20} />
          {creating ? 'Criando...' : 'AGENDAR NOVO RACHA'}
        </button>
      </div>

      <h3 className="title-main" style={{ color: 'var(--text-main)', marginBottom: '16px', fontSize: '1.2rem' }}>Histórico de Jogos</h3>

      {games.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)', border: '1px dashed var(--border-color)', borderRadius: '12px' }}>
          Nenhum jogo registrado no sistema ainda.
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {games.map(game => {
            const numInscritos = game.game_rosters?.[0]?.count || 0;
            
            return (
              <div key={game.id} className="glass-panel" style={{ padding: '20px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: game.status === 'agendado' ? '4px solid var(--success)' : game.status === 'em_andamento' ? '4px solid var(--warning)' : '4px solid var(--primary-dark)' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                    <span style={{ fontWeight: 'bold', fontSize: '1.1rem' }}>Racha #{game.numero}</span>
                    <span style={{ 
                      fontSize: '0.7rem', 
                      padding: '2px 8px', 
                      borderRadius: '12px', 
                      background: game.status === 'agendado' ? 'rgba(34, 197, 94, 0.2)' : 'rgba(255,255,255,0.1)',
                      color: game.status === 'agendado' ? 'var(--success)' : 'var(--text-muted)',
                      textTransform: 'uppercase',
                      fontWeight: 'bold'
                    }}>
                      {game.status.replace('_', ' ')}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '16px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Calendar size={14}/> {new Date(game.data_jogo).toLocaleDateString('pt-BR')}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}><Users size={14}/> {numInscritos} Confirmados</span>
                  </div>
                </div>

                <button onClick={() => navigate(`/admin/sumula/${game.id}`)} className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
                  {game.status === 'finalizado' ? 'Ver Súmula' : 'Gerenciar'}
                </button>
              </div>
            )
          })}
        </div>
      )}

    </div>
  );
}
