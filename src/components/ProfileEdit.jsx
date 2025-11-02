// components/ProfileEdit.jsx
import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

export default function ProfileEdit() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const user = supabase.auth.getUser(); // v2 returns promise
      const { data: { user: u } } = await supabase.auth.getUser();
      if (!u) { setLoading(false); return; }

      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', u.id)
        .single();

      if (error) {
        // if no profile yet, you can initialize one
        setProfile({ full_name: '', phone: '', email: '', address: ''});
      } else setProfile(data);
      setLoading(false);
    }
    load();
  }, []);

  const handleSave = async () => {
    setLoading(true);
    const { error } = await supabase
      .from('profiles')
      .upsert({
        ...profile,
        updated_at: new Date().toISOString()
      }, { returning: 'representation' });
    setLoading(false);
    if (error) alert('Save failed: ' + error.message);
    else alert('Profile saved');
  };

  if (loading) return <div>Loading...</div>;
  if (!profile) return <div>Please login first</div>;

  return (
    <div className="space-y-2">
      <input value={profile.full_name||''} onChange={e=>setProfile({...profile, full_name: e.target.value})} placeholder="Full name" />
      <input value={profile.phone||''} onChange={e=>setProfile({...profile, phone: e.target.value})} placeholder="Phone" />
      <input value={profile.email||''} onChange={e=>setProfile({...profile, email: e.target.value})} placeholder="Email" />
      <textarea value={profile.address||''} onChange={e=>setProfile({...profile, address: e.target.value})} placeholder="Address" />
      <button onClick={handleSave}>Save</button>
    </div>
  );
}
