/* Browser session-only connection configuration. No production credentials bundled. */
const ConnectionSetup=(()=>{
 const key='wavewise-test-connection-v1';
 function validate(url,apiKey){
  url=String(url||'').trim().replace(/\/$/,'');apiKey=String(apiKey||'').trim();
  if(!/^https:\/\/[a-z0-9-]+\.supabase\.co$/i.test(url))throw Error('Enter a Supabase project URL, such as https://project-ref.supabase.co.');
  if(!/^sb_publishable_[A-Za-z0-9_-]+$/.test(apiKey))throw Error('Use a modern sb_publishable_ key only. Never enter a secret or service_role key.');
  return {url,apiKey};
 }
 function read(storage){try{const raw=storage.getItem(key);if(raw){const c=JSON.parse(raw);return validate(c.url,c.apiKey);}}catch(e){}return null;}
 function save(storage,url,apiKey){const c=validate(url,apiKey);storage.setItem(key,JSON.stringify(c));return c;}
 function clear(storage){storage.removeItem(key);}
 function startClient(sdk,url,apiKey,storage){if(!sdk||typeof sdk.createClient!=='function')throw Error('Supabase SDK could not load.');if(!storage)throw Error('Browser session storage is unavailable.');return sdk.createClient(url,apiKey,{auth:{storage,persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}});}
 return {validate,read,save,clear,startClient};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=ConnectionSetup;
