/* Sign-in for the public site. Fill in your Supabase project's URL and its anon (public) key, from
   Supabase → Project Settings → API. Both are meant to be public: the database's row rules keep each
   player's progress private. Never put the service_role or secret key here.
   Left empty, the game saves only in the player's browser, with no sign-in button.
   googleClientId: the Google OAuth client's ID (Google Cloud → Google Auth Platform → Clients), also public. With
   it the game signs in with Google directly, so Google's screens name the game's address; the same ID must be in
   Supabase → Authentication → Providers → Google. Left out, sign-in goes through Supabase's redirect. Its secret
   goes only in Supabase, never here. */
window.SHILOV_SUPABASE = {
  url: 'https://jvdmlejfzxtfsmjewnya.supabase.co',
  anonKey: 'sb_publishable_1spTnU2ugtk4BN9I_9axHw_9-3YgxL4',
  googleClientId: '23112746765-d7taf90oigogpkfs24hcth2qq5l4t27e.apps.googleusercontent.com'
};
