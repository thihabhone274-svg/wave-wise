const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const read=p=>fs.readFileSync(path.join(__dirname,'..',p),'utf8');
function reactionFixture(){
 const toasts=[];let fail=true;
 const client={from(){return{upsert:async()=>fail?{error:{message:'denied'}}:{error:null},select(){return this},eq:async()=>({data:[{user_id:'u',is_like:true}]}),delete(){return this}}}};
 const win={__MTP_SB:client,addEventListener(){}},doc={addEventListener(){},querySelectorAll(){return []}};
 const api={getCurrentUser:()=>({id:'u'}),services:{get:()=>({service_uuid:'s'})}};
 const src=read('js/interactions/reactions.js').replace('window.MTPReactions = { hydrateVisible: hydrateVisible, refreshThumb: refreshThumb };','window.MTPReactions = { hydrateVisible,refreshThumb,setReaction };');
 new Function('window','document','API','showToast','console',src)(win,doc,api,(msg,kind)=>toasts.push({msg,kind}),{warn(){}});
 return {win,toasts,allow:()=>{fail=false}};
}
test('reaction API rejection produces error and no success',async()=>{const x=reactionFixture();await x.win.MTPReactions.setReaction('demo',true);assert.ok(x.toasts.some(t=>t.kind==='error'));assert.ok(!x.toasts.some(t=>t.kind==='success'));});
test('successful reaction refreshes current user count',async()=>{const x=reactionFixture();x.allow();await x.win.MTPReactions.setReaction('demo',true);assert.equal(x.win.__MTP_LIKES.demo.mine,'up');assert.ok(x.toasts.some(t=>t.kind==='success'));});
function shelfFixture(){
 const writes=[];let fail=true;const win={__MTP_USER:{id:'u'},__MTP_SB:{from(){return{upsert:async()=>fail?{error:{message:'denied'}}:{error:null}}}}};
 const storage={forUser:(k,u)=>k+u,get:(k,d)=>d,setText:(k,v)=>writes.push(k),getText:()=>'',set(){}};
 new Function('window','MTPStorage','console',read('js/sync.js'))(win,storage,{warn(){}});
 return {win,writes,allow:()=>{fail=false}};
}
test('failed shelf sync does not advance timestamp',async()=>{const x=shelfFixture();await x.win.__MTP_SYNC.push();assert.equal(x.writes.length,0);});
test('successful shelf sync advances timestamp',async()=>{const x=shelfFixture();x.allow();await x.win.__MTP_SYNC.push();assert.equal(x.writes.length,1);});
test('placeholder settings success messages removed',()=>{const s=read('js/tidewell-ui.js');for(const phrase of ['Password changed!','Preferences saved!','Display language preference saved','Message sent'])assert.ok(!s.includes(phrase));});
test('explore uses explicit total budget and relative dates',()=>{const s=read('js/tidewell-ui.js');assert.ok(s.includes('Total trip budget</label>'));assert.ok(s.includes('Phase1.dateOffset(1)')&&s.includes('Phase1.dateOffset(4)'));});
test('transport UI offers explicit direction values',()=>{const s=read('js/tidewell-ui.js');assert.ok(s.includes('class="transport-leg"')&&s.includes('value="out"')&&s.includes('value="back"')&&s.includes('>Outbound</option>')&&s.includes('>Return</option>'));});
