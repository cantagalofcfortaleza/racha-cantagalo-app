import { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate, Link } from 'react-router-dom';
import { UserPlus, Mail, Lock, User } from 'lucide-react';

export default function Register() {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Cria o usuário na Auth do Supabase
      // O gatilho (trigger) no banco de dados criará automaticamente 
      // o perfil (profiles) e as estatísticas zeradas (player_statistics).
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nome: nome,
          }
        }
      });

      if (signUpError) throw signUpError;

      if (data?.user?.identities?.length === 0) {
        throw new Error('Este e-mail já está cadastrado.');
      }

      setSuccess('Conta criada com sucesso! Você já pode fazer login e preencher sua carteirinha.');
      
      // Limpa o formulário
      setNome('');
      setEmail('');
      setPassword('');

    } catch (err) {
      let errorMessage = err.message;
      if (err.message.includes('Password should be at least')) {
        errorMessage = 'A senha deve ter pelo menos 6 caracteres.';
      }
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
      <div className="glass-panel" style={{ width: '100%', maxWidth: '450px', padding: '40px', position: 'relative', overflow: 'hidden' }}>
        
        {/* Detalhe de Design */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '4px', background: 'linear-gradient(90deg, var(--primary), var(--accent))' }}></div>

        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ display: 'inline-flex', padding: '16px', borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', color: 'var(--primary)', marginBottom: '16px' }}>
            <UserPlus size={32} />
          </div>
          <h1 className="title-bebas" style={{ fontSize: '2.5rem', color: 'var(--text-main)', letterSpacing: '2px', margin: 0 }}>CRIAR CONTA</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginTop: '8px' }}>
            Junte-se ao Racha Cantagalo
          </p>
        </div>

        {error && (
          <div style={{ background: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', padding: '12px', borderRadius: '8px', marginBottom: '24px', fontSize: '0.9rem', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
            {error}
          </div>
        )}

        {success && (
          <div style={{ background: 'rgba(34, 197, 94, 0.1)', color: 'var(--success)', padding: '12px', borderRadius: '8px', marginBottom: '24px', fontSize: '0.9rem', textAlign: 'center', border: '1px solid rgba(34, 197, 94, 0.2)' }}>
            {success}
            <div style={{ marginTop: '12px' }}>
              <Link to="/login" className="btn btn-outline" style={{ display: 'inline-block', width: '100%' }}>Ir para o Login</Link>
            </div>
          </div>
        )}

        {!success && (
          <form onSubmit={handleRegister}>
            <div className="input-group">
              <label className="input-label">Nome Completo</label>
              <div style={{ position: 'relative' }}>
                <User size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="text" 
                  className="input-field" 
                  style={{ paddingLeft: '48px' }}
                  value={nome} 
                  onChange={(e) => setNome(e.target.value)} 
                  placeholder="Seu nome"
                  required 
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">E-mail</label>
              <div style={{ position: 'relative' }}>
                <Mail size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="email" 
                  className="input-field" 
                  style={{ paddingLeft: '48px' }}
                  value={email} 
                  onChange={(e) => setEmail(e.target.value)} 
                  placeholder="seu@email.com"
                  required 
                />
              </div>
            </div>

            <div className="input-group">
              <label className="input-label">Senha</label>
              <div style={{ position: 'relative' }}>
                <Lock size={20} style={{ position: 'absolute', left: '16px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input 
                  type="password" 
                  className="input-field" 
                  style={{ paddingLeft: '48px' }}
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)} 
                  placeholder="Mínimo 6 caracteres"
                  required 
                  minLength={6}
                />
              </div>
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '14px', fontSize: '1.1rem', marginTop: '12px' }} disabled={loading}>
              {loading ? 'Criando conta...' : 'CADASTRAR'}
            </button>
            
            <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
              Já tem uma conta? <Link to="/login" style={{ color: 'var(--primary-light)', textDecoration: 'none', fontWeight: 'bold' }}>Faça login</Link>
            </div>
          </form>
        )}

      </div>
    </div>
  );
}
