/* Offline exhibition session: pure, ephemeral, no real accounts or database writes. */
const Exhibition=(()=>{
 function session(catalog,scenario,engine){
  const services=catalog.services.filter(s=>s.isSimulated===true);
  let context={...scenario,items:[],spent:0}, sequence=0;
  const get=()=>({...context,items:context.items.map(x=>({...x}))});
  function recs(){return engine.rank(services,context);}
  function assess(){return engine.assess(services,context);}
  function add(serviceId,variantId,direction){
   const r=recs().find(x=>x.service.id===serviceId&&(x.variantId||null)===(variantId||null)&&(x.direction||null)===(direction||null));
   if(!r)throw Error('Option is no longer in the available recommendation list.');
   const item={id:'demo-item-'+(++sequence),refId:r.service.id,name:r.service.name,category:r.service.category,variant_id:r.variantId,direction:r.direction,qty:r.quantity,nights:r.nights,unitPrice:r.unitPrice,cost:r.total,item_status:'planned'};
   context.items.push(item);context.spent=context.items.reduce((sum,i)=>sum+i.cost,0);return {...item};
  }
  function remove(id){context.items=context.items.filter(i=>i.id!==id);context.spent=context.items.reduce((sum,i)=>sum+i.cost,0);}
  function reset(){context={...scenario,items:[],spent:0};sequence=0;}
  return {get,recs,assess,add,remove,reset};
 }
 async function catalog(rows,loader){return loader({from(name){return{select:async()=>({data:rows[name]||[]})};}});}
 return {session,catalog};
})();
if(typeof module!=='undefined')module.exports=Exhibition;
