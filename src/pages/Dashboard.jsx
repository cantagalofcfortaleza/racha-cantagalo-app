import { useAuth } from '../contexts/AuthContext';
import { LogOut, User, LayoutDashboard } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  if (!profile) {
    return (
      <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center' }}>
        <p>Carregando perfil...</p>
      </div>
    );
  }

  const isAdmin = profile.role === 'admin';

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto', padding: '40px 20px' }}>
      
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ width: '48px', height: '48px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold', fontSize: '1.2rem' }}>
            {profile.nome.substring(0, 1).toUpperCase()}
          </div>
          <div>
            <h1 className="title-bebas" style={{ fontSize: '1.8rem', lineHeight: '1', color: 'var(--accent)' }}>
              {profile.nome}
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
              {isAdmin ? '🛡️ Administrador' : '⚽ Atleta'} | {profile.categoria.toUpperCase()}
            </p>
          </div>
        </div>

        <button onClick={handleSignOut} className="btn btn-outline" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>
          <LogOut size={16} /> Sair
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
        
        {/* Atleta Area */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <User size={24} color="var(--primary-light)" />
            <h2 className="title-main" style={{ fontSize: '1.2rem' }}>Minha Carteirinha</h2>
          </div>
          <p style={{ color: 'var(--text-muted)', marginBottom: '16px', fontSize: '0.9rem' }}>
            Gerencie seus dados pessoais, informações médicas e foto.
          </p>
          <button onClick={() => navigate('/app/perfil')} className="btn btn-outline" style={{ width: '100%' }}>Acessar Perfil</button>
        </div>

        {/* Vagas / Presença Area */}
        <div className="glass-panel" style={{ padding: '24px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, left: 0, width: '4px', height: '100%', background: 'var(--primary)' }}></div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <span style={{ fontSize: '24px' }}>🔥</span>
            <h2 className="title-main" style={{ fontSize: '1.2rem' }}>Próximo Racha</h2>
          </div>
          <p style={{ color: 'var(--text-muted)', marginBottom: '16px', fontSize: '0.9rem' }}>
            Confirme sua presença ou desista dentro do prazo.
          </p>
          <button onClick={() => navigate('/app/vagas')} className="btn btn-primary" style={{ width: '100%' }}>
            Acessar Vagas ao Vivo
          </button>
        </div>

        {/* Ranking Area */}
        <div className="glass-panel" style={{ padding: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
            <span style={{ fontSize: '24px' }}>🏆</span>
            <h2 className="title-main" style={{ fontSize: '1.2rem', color: '#fbbf24' }}>Hall da Fama</h2>
          </div>
          <p style={{ color: 'var(--text-muted)', marginBottom: '16px', fontSize: '0.9rem' }}>
            Acompanhe o ranking da temporada (Artilheiros e Assistências).
          </p>
          <button onClick={() => navigate('/app/ranking')} className="btn btn-outline" style={{ width: '100%', borderColor: '#fbbf24', color: '#fbbf24' }}>
            Ver Ranking Geral
          </button>
        </div>

        {/* Admin Area */}
        {isAdmin && (
          <div className="glass-panel" style={{ padding: '24px', border: '1px solid var(--accent-glow)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
              <LayoutDashboard size={24} color="var(--accent)" />
              <h2 className="title-main" style={{ fontSize: '1.2rem', color: 'var(--accent)' }}>Painel de Controle</h2>
            </div>
            <p style={{ color: 'var(--text-muted)', marginBottom: '16px', fontSize: '0.9rem' }}>
              Gerencie súmulas, times, escalações e estatísticas da liga.
            </p>
            <button onClick={() => navigate('/admin')} className="btn" style={{ width: '100%', background: 'var(--accent)', color: 'black' }}>
              Acessar Súmula
            </button>
          </div>
        )}

      </div>
    </div>
  );
}
