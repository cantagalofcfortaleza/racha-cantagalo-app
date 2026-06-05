import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { LogIn, ShieldAlert } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const { error } = await signIn(email, password);
      if (error) {
        throw error;
      }
      navigate('/'); // Vai para a tela principal (Landing / App)
    } catch (err) {
      setError(err.message === 'Invalid login credentials' 
        ? 'E-mail ou senha incorretos. Lembre-se, seu e-mail provisório é atleta[ID]@rachacantagalo.com.br' 
        : err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      
      {/* Background decoration */}
      <div style={{ position: 'absolute', top: '-10%', right: '-5%', width: '400px', height: '400px', background: 'radial-gradient(circle, var(--primary-dark) 0%, transparent 70%)', filter: 'blur(60px)', opacity: 0.5, zIndex: -1 }} />
      <div style={{ position: 'absolute', bottom: '-10%', left: '-5%', width: '400px', height: '400px', background: 'radial-gradient(circle, var(--accent-dark) 0%, transparent 70%)', filter: 'blur(60px)', opacity: 0.2, zIndex: -1 }} />

      <div className="glass-panel animate-fade-in" style={{ width: '100%', maxWidth: '420px', padding: '40px 32px' }}>
        
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ width: '64px', height: '64px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', boxShadow: '0 0 20px rgba(220, 38, 38, 0.4)' }}>
            <span style={{ fontSize: '32px' }}>🐓</span>
          </div>
          <h1 className="title-bebas" style={{ fontSize: '2.5rem', color: 'var(--accent)', marginBottom: '8px' }}>Racha Cantagalo</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>Acesse o seu perfil e gerencie sua temporada.</p>
        </div>

        {error && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', borderRadius: '12px', color: 'var(--error)', marginBottom: '20px', fontSize: '0.85rem' }}>
            <ShieldAlert size={18} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleLogin}>
          <div className="input-group">
            <label className="input-label" htmlFor="email">E-mail ou CPF</label>
            <input 
              id="email"
              type="email" 
              className="input-field" 
              placeholder="atletaID@rachacantagalo.com.br"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="input-group" style={{ marginBottom: '32px' }}>
            <label className="input-label" htmlFor="password">Senha</label>
            <input 
              id="password"
              type="password" 
              className="input-field" 
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%' }}
            disabled={isLoading}
          >
            {isLoading ? 'Autenticando...' : (
              <>
                <LogIn size={20} />
                ENTRAR NA ÁREA DO ATLETA
              </>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          Ainda não é cadastrado? <Link to="/register" style={{ color: 'var(--primary-light)', textDecoration: 'none', fontWeight: 'bold' }}>Crie sua conta</Link>
        </div>
      </div>
    </div>
  );
}
