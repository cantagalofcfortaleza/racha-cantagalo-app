import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';

Object.assign(global, { WebSocket });

const SUPABASE_URL = 'https://mtikqbdypgsryoxbqcea.supabase.co';
const SUPABASE_SERVICE_KEY = 'sb_secret_Bslhb5l0ngrRhXqkrcV8-w_kyaBMTi-';

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_KEY);

async function createAdmin() {
  console.log('Criando usuário administrador...');
  const { data, error } = await supabase.auth.admin.createUser({
    email: 'robsondssd@hotmail.com',
    password: '123456',
    email_confirm: true,
    user_metadata: { nome: 'Robson Admin', cpf: '00000000000' }
  });

  if (error) {
    if (error.message.includes('already been registered')) {
        console.log('O usuário já existe! Vamos apenas torná-lo Admin.');
        const { data: users } = await supabase.auth.admin.listUsers();
        const user = users.users.find(u => u.email === 'robsondssd@hotmail.com');
        if (user) {
            await makeAdmin(user.id);
        }
    } else {
        console.error('Erro ao criar usuário:', error.message);
    }
    return;
  }
  
  await makeAdmin(data.user.id);
}

async function makeAdmin(userId) {
  const { error: profileError } = await supabase
    .from('profiles')
    .update({ role: 'admin', status: 'aprovado' })
    .eq('id', userId);
    
  if (profileError) {
    console.error('Erro ao atualizar permissão no perfil:', profileError.message);
  } else {
    console.log('✅ Administrador criado e configurado com sucesso!');
  }
}

createAdmin();
