import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('Missing environment variables');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false
  }
});

async function resetPassword() {
  try {
    // Find the user by email
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('id, email')
      .ilike('email', 'chara@therosahouse.com')
      .maybeSingle();

    if (userError) {
      console.error('Error finding user:', userError);
      return;
    }

    if (!userData) {
      console.error('User not found');
      return;
    }

    console.log('Found user:', userData.email);

    // Update the password using admin API
    const { data: authData, error: authError } = await supabase.auth.admin.updateUserById(
      userData.id,
      { password: 'Ne1410is8395!' }
    );

    if (authError) {
      console.error('Error updating password:', authError);
      return;
    }

    console.log('Password updated successfully for:', userData.email);
  } catch (error) {
    console.error('Error:', error);
  }
}

resetPassword();
