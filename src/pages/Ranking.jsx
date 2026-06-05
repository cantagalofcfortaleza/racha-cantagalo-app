import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { ArrowLeft, Trophy, FileText, Download } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Ranking() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState([]);

  useEffect(() => {
    fetchRanking();
  }, []);

  const fetchRanking = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('player_statistics')
        .select(`
          *,
          profiles:profile_id (nome, apelido, foto_url, categoria)
        `);

      if (error) throw error;
      setStats(data || []);
    } catch (err) {
      console.error('Erro ao buscar ranking:', err.message);
    } finally {
      setLoading(false);
    }
  };

  // Funções de ordenação específicas para cada painel
  const getTop = (criteria, limit = 10) => {
    return [...stats]
      .filter(s => {
        // Para goleiros, só mostra quem tem ponto de goleiro ou é da categoria goleiro
        if (criteria === 'pontos_goleiro') return s.profiles?.posicoes?.includes('GOL') || s.pontos_goleiro > 0;
        if (criteria === 'cartoes') return (s.cartoes_amarelos || 0) + (s.cartoes_vermelhos || 0) + (s.cartoes_azuis || 0) > 0;
        // Para os outros, mostra quem tem > 0
        return s[criteria] > 0;
      })
      .sort((a, b) => {
        if (criteria === 'cartoes') {
          const cartoesA = (a.cartoes_amarelos || 0) + (a.cartoes_azuis || 0) + (a.cartoes_vermelhos || 0);
          const cartoesB = (b.cartoes_amarelos || 0) + (b.cartoes_azuis || 0) + (b.cartoes_vermelhos || 0);
          if (cartoesA !== cartoesB) return cartoesB - cartoesA;
          return b.jogos - a.jogos;
        }
        
        if (b[criteria] !== a[criteria]) return b[criteria] - a[criteria];
        // Desempate
        if (b.jogos !== a.jogos) return b.jogos - a.jogos;
        return 0;
      })
      .slice(0, limit);
  };

  const topPontos = getTop('pontos', 50); // Ranking geral mostra mais gente
  const topGols = getTop('gols', 10);
  const topAssist = getTop('assistencias', 10);
  const topGoleiros = getTop('pontos_goleiro', 10);
  const topCartoes = getTop('cartoes', 10);

  // Componente de Tabela Reutilizável
  const RankingTable = ({ title, icon, subtitle, data, type }) => (
    <div style={{ 
      background: '#111', 
      border: '1px solid #dc2626', 
      borderRadius: '8px', 
      marginBottom: '24px',
      overflow: 'hidden'
    }}>
      {/* Header do Panel */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', borderBottom: '1px solid rgba(220, 38, 38, 0.3)' }}>
        <div>
          <h2 className="title-bebas" style={{ color: '#fbbf24', fontSize: '1.8rem', display: 'flex', alignItems: 'center', gap: '8px', margin: 0, textShadow: '2px 2px 4px rgba(0,0,0,0.5)' }}>
            <span style={{ fontSize: '24px' }}>{icon}</span> {title}
          </h2>
          {subtitle && <div style={{ color: '#aaa', fontSize: '0.8rem', marginTop: '4px' }}>{subtitle}</div>}
        </div>
        <button className="btn" style={{ background: '#fbbf24', color: '#000', padding: '6px 12px', fontSize: '0.8rem', fontWeight: 'bold', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <FileText size={14} /> Exportar PDF
        </button>
      </div>

      {/* Conteúdo do Panel */}
      <div style={{ padding: '20px' }}>
        {data.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px', color: '#666', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
            <span style={{ fontSize: '40px', opacity: 0.5 }}>{icon}</span>
            <div>Nenhum registro encontrado ainda.</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {data.map((stat, index) => (
              <div key={stat.profile_id} style={{ display: 'flex', alignItems: 'center', padding: '12px', background: 'rgba(255,255,255,0.03)', borderRadius: '6px' }}>
                <div style={{ width: '40px', fontWeight: 'bold', color: index < 3 ? '#fbbf24' : '#888', fontSize: '1.1rem' }}>
                  {index + 1}º
                </div>
                <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: '12px' }}>
                  {stat.profiles.foto_url ? (
                    <img src={stat.profiles.foto_url} style={{ width: '32px', height: '32px', borderRadius: '50%', objectFit: 'cover' }} />
                  ) : (
                    <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: '#333', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '14px', fontWeight: 'bold' }}>
                      {stat.profiles.nome.charAt(0)}
                    </div>
                  )}
                  <div>
                    <div style={{ fontWeight: 'bold', color: '#fff' }}>{stat.profiles.apelido || stat.profiles.nome}</div>
                    <div style={{ fontSize: '0.7rem', color: '#888' }}>{stat.jogos} jogos</div>
                  </div>
                </div>
                
                {/* Valor Destaque */}
                <div style={{ fontSize: '1.5rem', fontWeight: '900', fontFamily: 'var(--font-display)', color: '#fbbf24', textAlign: 'right' }}>
                  {type === 'cartoes' ? (
                    <div style={{ display: 'flex', gap: '6px', fontSize: '1rem' }}>
                      {stat.cartoes_amarelos > 0 && <span style={{ color: '#fbbf24' }}>🟨 {stat.cartoes_amarelos}</span>}
                      {stat.cartoes_azuis > 0 && <span style={{ color: '#3b82f6' }}>🟦 {stat.cartoes_azuis}</span>}
                      {stat.cartoes_vermelhos > 0 && <span style={{ color: '#ef4444' }}>🟥 {stat.cartoes_vermelhos}</span>}
                    </div>
                  ) : (
                    stat[type]
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div style={{ minHeight: '100vh', background: '#5a0000', paddingBottom: '80px' }}>
      
      {/* Top Navbar Simulation (Visual Only) */}
      <div style={{ background: '#111', padding: '16px', display: 'flex', gap: '8px', overflowX: 'auto', borderBottom: '2px solid #dc2626' }}>
        <button onClick={() => navigate('/')} className="btn" style={{ background: 'transparent', border: '1px solid #444', color: '#fff' }}>
          <ArrowLeft size={16} /> Voltar
        </button>
        <button className="btn" style={{ background: '#dc2626', border: '1px solid #fbbf24', color: '#fbbf24', fontWeight: 'bold' }}>
          📊 RANKING
        </button>
        <button onClick={() => navigate('/app/vagas')} className="btn" style={{ background: '#222', border: '1px solid #444', color: '#aaa' }}>
          🔥 NOVO RACHA
        </button>
        <button onClick={() => window.scrollTo(0, document.body.scrollHeight)} className="btn" style={{ background: '#222', border: '1px solid #444', color: '#aaa' }}>
          ⚙️ CONFIGURAÇÕES
        </button>
      </div>

      <div style={{ maxWidth: '900px', margin: '0 auto', padding: '24px 16px' }}>
        
        {loading ? (
          <div style={{ textAlign: 'center', padding: '50px', color: '#fff' }}>Carregando dados...</div>
        ) : (
          <>
            <RankingTable 
              title="RANKING DE PONTUAÇÃO" 
              icon="🏆" 
              subtitle="Baseado em Vitórias, Empates e Derrotas"
              data={topPontos} 
              type="pontos" 
            />

            <RankingTable 
              title="ARTILHARIA" 
              icon="⚽" 
              data={topGols} 
              type="gols" 
            />

            <RankingTable 
              title="GARÇONS (ASSISTÊNCIAS)" 
              icon="🎯" 
              data={topAssist} 
              type="assistencias" 
            />

            <RankingTable 
              title="RANKING DE GOLEIROS" 
              icon="🧤" 
              data={topGoleiros} 
              type="pontos_goleiro" 
            />

            <RankingTable 
              title="PAINEL DISCIPLINAR (CARTÕES)" 
              icon="🟨" 
              data={topCartoes} 
              type="cartoes" 
            />

            {/* Configurações Panel */}
            <div style={{ 
              background: '#111', 
              border: '1px solid #dc2626', 
              borderRadius: '8px', 
              padding: '24px'
            }}>
              <h2 className="title-bebas" style={{ color: '#fbbf24', fontSize: '1.5rem', display: 'flex', alignItems: 'center', gap: '8px', margin: '0 0 20px 0' }}>
                ⚙️ CONFIGURAÇÕES E BACKUP
              </h2>
              
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '24px' }}>
                <button className="btn" style={{ background: '#fbbf24', color: '#000', fontWeight: 'bold' }}>📄 EXPORTAR PDF</button>
                <button className="btn" style={{ background: '#dc2626', color: '#fff', fontWeight: 'bold' }}>💾 BACKUP JSON</button>
                <button className="btn" style={{ background: '#333', border: '1px solid #555', color: '#fff' }}>📥 IMPORTAR DADOS</button>
              </div>

              <div style={{ background: '#3f0000', border: '1px solid #dc2626', borderRadius: '6px', padding: '16px' }}>
                <h3 style={{ color: '#fbbf24', fontSize: '0.9rem', marginBottom: '8px', textTransform: 'uppercase' }}>Sistema de Pontuação:</h3>
                <ul style={{ color: '#fff', fontSize: '0.85rem', margin: 0, paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <li>Vitória: <strong>+3 pontos</strong></li>
                  <li>Empate: <strong>+1 ponto</strong></li>
                  <li>Derrota: <strong>0 pontos</strong></li>
                </ul>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
