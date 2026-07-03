const { createClient } = require('@supabase/supabase-js');

process.env.NODE_TLS_REJECT_UNAUTHORIZED = '0';

const supabaseUrl = 'https://gdxwfnnktulujdxahzln.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdkeHdmbm5rdHVsdWpkeGFoemxuIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMwNTQ0NDQsImV4cCI6MjA5ODYzMDQ0NH0.-BMP65mQ8hCoOGfZyMaiZdAb9Ag8-XUWngUWhZ1GXBo';

const supabase = createClient(supabaseUrl, supabaseKey);

async function run() {
  const testUserId = 'ec6eb3d8-7b5f-4f1e-b999-7732a83d90db'; // Praveen PS
  const testUsername = 'Praveen PS';
  const testPassword = 'PraveenPassword999';

  try {
    console.log('Testing profiles upsert...');
    const { data, error } = await supabase
      .from('profiles')
      .upsert({
        user_id: testUserId,
        username: testUsername,
        password: testPassword
      }, { onConflict: 'user_id' })
      .select();

    if (error) {
      console.error('Upsert failed:', error);
    } else {
      console.log('Upsert succeeded! Result:', data);
    }
  } catch (err) {
    console.error('Runtime error:', err);
  }
}

run();
