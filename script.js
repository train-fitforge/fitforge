
const SUPABASE_URL = 'https://wlyazaalftjyrgupjgpu.supabase.co';
const SUPABASE_KEY = 'sb_publishable_8bOUHjTlr7EJNdPlf5Bjhw_X-DkZeSn';

const supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

async function getCurrentUser() {
  const { data, error } = await supabaseClient.auth.getSession();

  if (error) throw error;

  return data.session?.user || null;
}

async function requireLogin() {
  const user = await getCurrentUser();

  if (!user) {
    window.location.replace('login.html');
    return null;
  }

  return user;
}

async function signOut() {
  const { error } = await supabaseClient.auth.signOut();

  if (error) {
    alert('Sign out failed: ' + error.message);
    return;
  }

  window.location.replace('login.html');
}

async function saveWorkout(title, plan) {
  const user = await getCurrentUser();

  if (!user) {
    window.location.replace('login.html');
    return false;
  }

  const { error } = await supabaseClient
    .from('workout_plans')
    .insert({
      user_id: user.id,
      title: title,
      plan: plan,
      completed_days: []
    });

  if (error) {
    alert('Could not save workout: ' + error.message);
    return false;
  }

  return true;
}

async function getSavedWorkouts() {
  const user = await getCurrentUser();

  if (!user) return [];

  const { data, error } = await supabaseClient
    .from('workout_plans')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false });

  if (error) {
    alert('Could not load workouts: ' + error.message);
    return [];
  }

  return data || [];
}

async function deleteWorkout(id) {
  const { error } = await supabaseClient
    .from('workout_plans')
    .delete()
    .eq('id', id);

  if (error) {
    alert('Could not delete workout: ' + error.message);
    return false;
  }

  return true;
}
