const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'), path=require('node:path');
const P=require('../js/core/phase1.js');
const source=fs.readFileSync(path.join(__dirname,'../js/api.js'),'utf8');
function fixture(){
 const plan={id:'p',name:'Demo',destination:'beach',startDate:'2026-12-20',endDate:'2026-12-23',travelers:2,budget:500,items:[],travelGroup:'Friends',purpose:'Relaxation',status:'draft'};
 const user={id:'u',full_name:'Before',email:'test@example.invalid'};
 const data={plans:[plan],history:[],feedback:[],saved:[],notifications:[]};
 let calls=[],fail=false,noRow=false;
 const mapPlan=(r,items)=>({...plan,id:r.plan_id||plan.id,name:r.plan_name,destination:'beach',startDate:r.start_date,endDate:r.end_date,travelers:r.traveler_count,budget:r.total_budget,items});
 const client={auth:{updateUser:async x=>{calls.push(['auth',x]);return fail?{error:{message:'denied'}}:{data:{}}},signOut:async()=>fail?{error:{message:'denied'}}:{error:null}},from(table){
  const chain={patch:null,update(p){this.patch=p;calls.push([table,p]);return this},insert(p){this.patch=p[0];calls.push([table,p[0]]);return this},eq(){return this},select(){return this},async single(){return fail?{error:{message:'denied'}}:{data:noRow?null:{...this.patch,plan_id:'p2',user_id:'u'}}}};return chain}};
 const window={__MTP_USER:user,__MTP_SB:client,USER_DATA:data,UserData:true};
 const UD={destUuidBySlug:s=>s==='beach'?'dest-uuid':null,mapPlanRow:mapPlan,providerNameBySlug:()=>'',mapHistoryRow:r=>r};
 const api=new Function('window','Phase1','UserData','USER_DATA',source+'\nreturn API;')(window,P,UD,data);
 api.history.append=()=>{};
 return {api,plan,window,calls,setFail:v=>fail=v,setNoRow:v=>noRow=v};
}
test('create preserves zero budget and rejects invalid traveller count',async()=>{const x=fixture();await x.api.plans.create({...x.plan,budget:0});assert.equal(x.calls[0][1].total_budget,0);await assert.rejects(()=>x.api.plans.create({...x.plan,travelers:0}));});
test('metadata update writes through before updating cache',async()=>{const x=fixture();await x.api.plans.updateMeta('p',{budget:700});assert.equal(x.calls[0][1].total_budget,700);assert.equal(x.plan.budget,700);});
test('metadata failure or zero returned rows leaves cache unchanged',async()=>{const x=fixture();x.setFail(true);await assert.rejects(()=>x.api.plans.updateMeta('p',{budget:900}));assert.equal(x.plan.budget,500);x.setFail(false);x.setNoRow(true);await assert.rejects(()=>x.api.plans.updateMeta('p',{budget:900}));assert.equal(x.plan.budget,500);});
test('invalid quantity and missing transport leg never write',async()=>{const x=fixture();const transport={category:'Transport',destination:'beach',id:'s',price:10};await assert.rejects(()=>x.api.plans.addItem('p',transport,{quantity:1}));await assert.rejects(()=>x.api.plans.addItem('p',transport,{direction:'back',quantity:0}));assert.equal(x.calls.length,0);});
test('profile only updates on successful response',async()=>{const x=fixture();x.setFail(true);await assert.rejects(()=>x.api.updateProfile('u',{full_name:'After'}));assert.equal(x.window.__MTP_USER.full_name,'Before');x.setFail(false);await x.api.updateProfile('u',{full_name:'After'});assert.equal(x.window.__MTP_USER.full_name,'After');});
test('password change sends current password and rejects provider failure',async()=>{const x=fixture();x.setFail(true);await assert.rejects(()=>x.api.changePassword('u','old','newpass'));assert.equal(x.calls[0][1].current_password,'old');x.setFail(false);assert.equal(await x.api.changePassword('u','old','newpass'),true);});
test('logout failure does not falsely clear session',async()=>{const x=fixture();x.setFail(true);await assert.rejects(()=>x.api.logout());assert.equal(x.window.__MTP_USER.id,'u');x.setFail(false);await x.api.logout();assert.equal(x.window.__MTP_USER,null);});
