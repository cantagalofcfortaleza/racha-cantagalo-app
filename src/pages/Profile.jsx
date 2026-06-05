import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase } from '../lib/supabaseClient';
import { ArrowLeft, Save, Upload, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const POSICOES_OPCOES = [
  { id: 'GOL', label: 'Goleiro', icon: '🧤', cor: '#3b82f6' },
  { id: 'LAT', label: 'Lateral', icon: '🏃', cor: '#f59e0b' },
  { id: 'ZAG', label: 'Zagueiro', icon: '🛡️', cor: '#64748b' },
  { id: 'VOL', label: 'Volante', icon: '⚙️', cor: '#8b5cf6' },
  { id: 'MEI', label: 'Meia', icon: '🎯', cor: '#10b981' },
  { id: 'AT', label: 'Atacante', icon: '⚡', cor: '#ef4444' }
];

export default function Profile() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  
  // States para o form
  const [formData, setFormData] = useState({
    nome: '',
    apelido: '',
    celular: '',
    posicoes: [],
    foto_url: ''
  });
  
  const [healthData, setHealthData] = useState({
    contato_emergencia_nome: '',
    contato_emergencia_parentesco: '',
    contato_emergencia_telefone: '',
    tem_plano_saude: false,
    nome_plano: '',
    alergias: '',
    observacoes: ''
  });

  const fileInputRef = useRef(null);

  useEffect(() => {
    if (profile) {
      setFormData({
        nome: profile.nome || '',
        apelido: profile.apelido || '',
        celular: profile.celular || '',
        posicoes: profile.posicoes || [],
        foto_url: profile.foto_url || ''
      });
      fetchHealthInfo();
    }
  }, [profile]);

  const fetchHealthInfo = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('health_info')
        .select('*')
        .eq('profile_id', profile.id)
        .single();
      
      if (data) {
        setHealthData(data);
      }
    } catch (err) {
      console.log('Nenhuma info de saúde prévia encontrada', err);
    } finally {
      setLoading(false);
    }
  };

  const handlePosicaoClick = (posId) => {
    setFormData(prev => {
      const posicoes = prev.posicoes.includes(posId)
        ? prev.posicoes.filter(p => p !== posId)
        : [...prev.posicoes, posId];
      return { ...prev, posicoes };
    });
  };

  const uploadPhoto = async (event) => {
    try {
      setSaving(true);
      if (!event.target.files || event.target.files.length === 0) return;
      
      const file = event.target.files[0];
      const fileExt = file.name.split('.').pop();
      const fileName = `${profile.id}-${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      let { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
      
      setFormData(prev => ({ ...prev, foto_url: data.publicUrl }));
      setMessage('Foto carregada! Clique em Salvar para manter as alterações.');
    } catch (error) {
      setMessage('Erro ao subir foto: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');

    try {
      // 1. Salvar Profile
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          nome: formData.nome,
          apelido: formData.apelido,
          celular: formData.celular,
          posicoes: formData.posicoes,
          foto_url: formData.foto_url
        })
        .eq('id', profile.id);

      if (profileError) throw profileError;

      // 2. Salvar Health Info
      const { data: existingHealth } = await supabase.from('health_info').select('id').eq('profile_id', profile.id).single();
      
      if (existingHealth) {
        const { error: healthError } = await supabase
          .from('health_info')
          .update(healthData)
          .eq('profile_id', profile.id);
        if (healthError) throw healthError;
      } else {
        const { error: healthError } = await supabase
          .from('health_info')
          .insert({ ...healthData, profile_id: profile.id });
        if (healthError) throw healthError;
      }

      setMessage('✅ Perfil atualizado com sucesso!');
    } catch (error) {
      setMessage('❌ Erro: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div style={{ textAlign: 'center', padding: '50px' }}>Carregando dados...</div>;

  return (
    <div style={{ maxWidth: '600px', margin: '0 auto', padding: '20px' }}>
      
      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '32px' }}>
        <button onClick={() => navigate('/')} className="btn btn-outline" style={{ padding: '8px', borderRadius: '50%' }}>
          <ArrowLeft size={20} />
        </button>
        <h1 className="title-main" style={{ fontSize: '1.5rem', color: 'var(--text-main)' }}>Minha Carteirinha</h1>
      </div>

      <div className="glass-panel" style={{ padding: '32px 24px', textAlign: 'center', marginBottom: '24px' }}>
        <input 
          type="file" 
          accept="image/*" 
          ref={fileInputRef} 
          style={{ display: 'none' }} 
          onChange={uploadPhoto} 
        />
        
        <div style={{ position: 'relative', width: '100px', height: '100px', margin: '0 auto 16px' }}>
          {formData.foto_url ? (
            <img src={formData.foto_url} alt="Avatar" style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary)' }} />
          ) : (
            <div style={{ width: '100%', height: '100%', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--primary-dark))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '36px', fontWeight: 'bold' }}>
              {formData.nome.charAt(0)}
            </div>
          )}
          <button 
            onClick={() => fileInputRef.current.click()}
            style={{ position: 'absolute', bottom: 0, right: 0, background: 'var(--accent)', border: 'none', borderRadius: '50%', width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'black' }}
          >
            <Upload size={16} />
          </button>
        </div>

        <h2 className="title-bebas" style={{ fontSize: '1.8rem', color: 'var(--accent)' }}>{formData.nome}</h2>
        <div style={{ display: 'inline-block', padding: '4px 12px', background: 'rgba(255,255,255,0.1)', borderRadius: '20px', fontSize: '0.8rem', fontWeight: 'bold', letterSpacing: '1px', marginTop: '8px' }}>
          {profile?.categoria.toUpperCase()}
        </div>
      </div>

      {message && (
        <div style={{ padding: '12px', borderRadius: '8px', background: message.includes('✅') ? 'rgba(34, 197, 94, 0.1)' : 'rgba(239, 68, 68, 0.1)', color: message.includes('✅') ? 'var(--success)' : 'var(--error)', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.9rem' }}>
          <AlertCircle size={18} /> {message}
        </div>
      )}

      <form onSubmit={handleSubmit}>
        
        {/* DADOS PESSOAIS */}
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
          <h3 className="title-main" style={{ color: 'var(--primary-light)', marginBottom: '16px', fontSize: '1.1rem', textTransform: 'uppercase' }}>📋 Dados Pessoais</h3>
          
          <div className="input-group">
            <label className="input-label">Nome Completo</label>
            <input type="text" className="input-field" value={formData.nome} onChange={e => setFormData({...formData, nome: e.target.value})} required />
          </div>
          
          <div className="input-group">
            <label className="input-label">Apelido (Nome na camisa)</label>
            <input type="text" className="input-field" value={formData.apelido} onChange={e => setFormData({...formData, apelido: e.target.value})} />
          </div>

          <div className="input-group">
            <label className="input-label">Celular / WhatsApp</label>
            <input type="tel" className="input-field" value={formData.celular} onChange={e => setFormData({...formData, celular: e.target.value})} />
          </div>

          <div className="input-group" style={{ marginTop: '24px' }}>
            <label className="input-label">Posições de preferência</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {POSICOES_OPCOES.map(pos => {
                const isSelected = formData.posicoes.includes(pos.id);
                return (
                  <div 
                    key={pos.id} 
                    onClick={() => handlePosicaoClick(pos.id)}
                    style={{ padding: '12px 8px', borderRadius: '12px', border: `2px solid ${isSelected ? pos.cor : 'rgba(255,255,255,0.1)'}`, background: isSelected ? `${pos.cor}22` : 'rgba(255,255,255,0.02)', textAlign: 'center', cursor: 'pointer', transition: 'all 0.2s' }}
                  >
                    <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{pos.icon}</div>
                    <div style={{ fontSize: '0.75rem', fontWeight: 'bold', color: isSelected ? pos.cor : 'var(--text-muted)' }}>{pos.label}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* EMERGÊNCIA */}
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '24px' }}>
          <h3 className="title-main" style={{ color: 'var(--primary-light)', marginBottom: '16px', fontSize: '1.1rem', textTransform: 'uppercase' }}>🆘 Contato de Emergência</h3>
          
          <div className="input-group">
            <label className="input-label">Nome do Contato</label>
            <input type="text" className="input-field" value={healthData.contato_emergencia_nome} onChange={e => setHealthData({...healthData, contato_emergencia_nome: e.target.value})} />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
            <div className="input-group">
              <label className="input-label">Parentesco</label>
              <input type="text" className="input-field" value={healthData.contato_emergencia_parentesco} onChange={e => setHealthData({...healthData, contato_emergencia_parentesco: e.target.value})} />
            </div>
            <div className="input-group">
              <label className="input-label">Telefone</label>
              <input type="tel" className="input-field" value={healthData.contato_emergencia_telefone} onChange={e => setHealthData({...healthData, contato_emergencia_telefone: e.target.value})} />
            </div>
          </div>
        </div>

        {/* SAÚDE */}
        <div className="glass-panel" style={{ padding: '24px', marginBottom: '32px' }}>
          <h3 className="title-main" style={{ color: 'var(--primary-light)', marginBottom: '16px', fontSize: '1.1rem', textTransform: 'uppercase' }}>🏥 Saúde</h3>
          
          <div className="input-group" style={{ marginBottom: '16px' }}>
            <label className="input-label">Possui Plano de Saúde?</label>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button type="button" onClick={() => setHealthData({...healthData, tem_plano_saude: true})} className={`btn ${healthData.tem_plano_saude ? 'btn-primary' : 'btn-outline'}`} style={{ flex: 1 }}>SIM</button>
              <button type="button" onClick={() => setHealthData({...healthData, tem_plano_saude: false})} className={`btn ${!healthData.tem_plano_saude ? 'btn-primary' : 'btn-outline'}`} style={{ flex: 1 }}>NÃO</button>
            </div>
          </div>

          {healthData.tem_plano_saude && (
            <div className="input-group animate-fade-in">
              <label className="input-label">Qual o plano?</label>
              <input type="text" className="input-field" value={healthData.nome_plano} onChange={e => setHealthData({...healthData, nome_plano: e.target.value})} />
            </div>
          )}

          <div className="input-group">
            <label className="input-label">Alergias (Medicamentos/Outros)</label>
            <input type="text" className="input-field" value={healthData.alergias} onChange={e => setHealthData({...healthData, alergias: e.target.value})} placeholder="Ex: Dipirona, Frutos do mar..." />
          </div>

          <div className="input-group">
            <label className="input-label">Observações Médicas Importantes</label>
            <textarea className="input-field" rows="3" value={healthData.observacoes} onChange={e => setHealthData({...healthData, observacoes: e.target.value})} placeholder="Problemas cardíacos, asma, etc." />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '16px', fontSize: '1.1rem', marginBottom: '40px' }} disabled={saving}>
          <Save size={20} />
          {saving ? 'Salvando...' : 'SALVAR ALTERAÇÕES'}
        </button>

      </form>
    </div>
  );
}
