const { createClient } = require('@supabase/supabase-js');

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const supabaseUrl = 'https://gdxwfnnktulujdxahzln.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdkeHdmbm5rdHVsdWpkeGFoemxuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMwNTQ0NDQsImV4cCI6MjA5ODYzMDQ0NH0.-BMP65mQ8hCoOGfZyMaiZdAb9Ag8-XUWngUWhZ1GXBo';

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const phoneVal = '8838454529';
  console.log('Testing RPC for phone:', phoneVal);

  try {
    const { data, error } = await supabase
      .rpc('resolve_phone_to_username', { input_phone: phoneVal });

    if (error) {
      console.error('RPC Error:', error);
    } else {
      console.log('RPC Result:', data);
    }
  } catch (err) {
    console.error('Execution Error:', err);
  }
}

run();
