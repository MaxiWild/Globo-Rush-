/*GEN*/
const cat=a=>{const r=new Uint8Array(a.reduce((n,x)=>n+x.length,0));let o=0;for(const x of a){r.set(x,o);o+=x.length}return r};
const der=(tag,...parts)=>{const b=cat(parts.map(p=>p instanceof Uint8Array?p:Uint8Array.from(p))),n=b.length;
  const len=n<128?[n]:n<256?[129,n]:[130,n>>8,n&255];return cat([Uint8Array.from([tag,...len]),b])};
const txt=s=>new TextEncoder().encode(s);
const b64=u=>{let s='';for(const c of u)s+=String.fromCharCode(c);return btoa(s)};
async function makeKey(){
  const alg={name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'};
  const pair=await crypto.subtle.generateKey(alg,true,['sign','verify']);
  const priv=new Uint8Array(await crypto.subtle.exportKey('pkcs8',pair.privateKey));
  const spki=new Uint8Array(await crypto.subtle.exportKey('spki',pair.publicKey));
  const sha256rsa=der(48,[6,9,42,134,72,134,247,13,1,1,11],[5,0]);
  const name=der(48,der(49,der(48,[6,3,85,4,3],der(12,txt('Globo Rush')))));
  const serial=crypto.getRandomValues(new Uint8Array(8));serial[0]=serial[0]&63|64;
  const valid=der(48,der(23,txt('260101000000Z')),der(24,txt('20760101000000Z')));
  const tbs=der(48,der(160,[2,1,2]),der(2,serial),sha256rsa,name,valid,name,spki);
  const sig=new Uint8Array(await crypto.subtle.sign(alg.name,pair.privateKey,tbs));
  const cert=der(48,tbs,sha256rsa,der(3,[0],sig));
  const h=new Uint8Array(await crypto.subtle.digest('SHA-256',cert));
  return {secret:b64(priv)+'.'+b64(cert),code:[...h.slice(0,4)].map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase()};
}
/*END*/
makeKey().then(k=>console.log(k.secret))
