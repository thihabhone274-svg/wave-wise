/* Wave Wise V2: pure recommendation and pricing rules.
   Estimates, not inventory or booking guarantees. */
const Recommendation = (() => {
 const supported=['Hotel','Transport','Activity'];
 const targets={
  relaxation:{Hotel:[.35,.60],Transport:[.12,.32],Activity:[.08,.25]},
  adventure:{Hotel:[.35,.45],Transport:[.12,.30],Activity:[.20,.40]},
  business:{Hotel:[.50,.65],Transport:[.20,.35],Activity:[0,.10]},
  cultural:{Hotel:[.35,.55],Transport:[.15,.30],Activity:[.15,.35]}
 };
 const clean=s=>String(s||'').toLowerCase().trim().replace(/[ _]+/g,'-');
 const num=v=>v!==null&&v!==undefined&&v!==''&&Number.isFinite(Number(v))?Number(v):null;
 const positive=v=>Number.isSafeInteger(num(v))&&num(v)>0;
 const active=i=>i.item_status!=='failed'&&i.item_status!=='disliked';
 const key=v=>v&&(v.variant_id||v.id)||null;
 function options(s){
  const list=s.category==='Transport'?(s.officialSchedules||s.roomTypes||[]):(s.roomTypes||[]);
  if(list.length||s.hasVariants)return list.filter(v=>v.isActive!==false);
  return [{id:null,name:'Standard',price:s.price,capacity:null,isBase:true}];
 }
 function basis(s){return s.pricingBasis||s.pricing_type||'';}
 function quote(s,v,ctx){
  const pax=num(ctx.travelers), nights=num(ctx.nights), price=num(v.price), cap=num(v.capacity), model=basis(s);
  if(!positive(pax)||price===null||price<0||v.isActive===false||s.isActive===false||s.isPriceKnown===false&&v.isBase)return null;
  let quantity, multiplier=1, unit;
  if(s.category==='Hotel'&&model==='per_night'){
   if(!positive(cap)||!positive(nights))return null;
   quantity=Math.ceil(pax/cap);multiplier=nights;unit='rooms';
  }else if(s.category==='Transport'&&model==='per_vehicle_per_way'){
   if(!positive(cap))return null;quantity=Math.ceil(pax/cap);unit='vehicles';
  }else if(s.category==='Transport'&&model==='per_way_per_person'){
   if(positive(cap)&&pax>cap)return null;quantity=pax;unit='tickets';
  }else if(s.category==='Activity'&&(model==='per_person'||model==='free')){
   if(positive(cap)&&pax>cap)return null;if(model==='free'&&price!==0)return null;quantity=pax;unit='participants';
  }else return null;
  const total=price*quantity*multiplier;if(!Number.isFinite(total))return null;
  return {variant:v,variantId:key(v),variantName:v.name||'Standard',unitPrice:price,quantity,nights:multiplier,unit,total,basis:model};
 }
 function context(ctx){
  const items=(ctx.items||[]).filter(active),budget=num(ctx.budget),spent=num(ctx.spent);
  const categorySpent=ctx.categorySpent||{};
  return {...ctx,items,budget,spent:spent===null?0:spent,remaining:budget===null?null:budget-(spent===null?0:spent),categorySpent};
 }
 function missing(ctx){
  return {Hotel:ctx.nights>0&&!ctx.items.some(i=>i.category==='Hotel'),
    out:!ctx.items.some(i=>i.category==='Transport'&&i.direction==='out'),
    back:!ctx.items.some(i=>i.category==='Transport'&&i.direction==='back')};
 }
 function candidates(services,ctx){
  const needed=missing(ctx), result=[];
  for(const s of services||[]){
   if(!supported.includes(s.category)||s.isActive===false||(ctx.destination&&s.destination!==ctx.destination)||ctx.reactions?.[s.id]?.mine==='down')continue;
   if(s.category==='Hotel'&&!needed.Hotel)continue;
   const legs=s.category==='Transport'?['out','back'].filter(l=>needed[l]):[null];
   for(const leg of legs){
    for(const v of options(s)){
     if(v.direction&&leg&&v.direction!==leg)continue;
     const q=quote(s,v,ctx);if(!q)continue;
     if(ctx.items.some(i=>i.refId===s.id&&(i.direction||null)===leg&&(i.variant_id||null)===(q.variantId||null)))continue;
     result.push({...q,service:s,direction:leg});
    }
   }
  }
  return result;
 }
 function slot(c){return c.service.category==='Transport'?c.direction:c.service.category;}
 function estimateEssentials(candidates,needed){
  const result={};for(const k of ['Hotel','out','back']){
   if(!needed[k])continue;
   const list=candidates.filter(c=>slot(c)===k);
   result[k]=list.length?Math.min(...list.map(c=>c.total)):null;
  }
  return result;
 }
 function assess(services,input){
  const ctx=context(input), need=missing(ctx), c=candidates(services,ctx), mins=estimateEssentials(c,need);
  const unknown=Object.keys(mins).filter(k=>mins[k]===null);
  const minimum=Object.values(mins).reduce((sum,n)=>sum+(n||0),0);
  const status=ctx.remaining===null?'unknown':minimum>ctx.remaining||ctx.remaining<0?'over':unknown.length?'unknown':'possible';
  return {status,remaining:ctx.remaining,minimum,unknown,missing:need};
 }
 function rank(services,input={}){
  const ctx=context(input);
  if(ctx.budget===null||ctx.budget<0||!positive(ctx.travelers)||!Number.isInteger(num(ctx.nights))||num(ctx.nights)<0)return [];
  const need=missing(ctx), all=candidates(services,ctx), mins=estimateEssentials(all,need);
  const purpose=clean(ctx.purpose), group=clean(ctx.group||ctx.travelGroup);
  const allocation=targets[purpose]||targets.relaxation;
  const scored=all.map(c=>{
   const cat=c.service.category, tags=new Set((c.service.contextTags||[]).map(clean));
   const fit=c.total<=ctx.remaining;
   const others=Object.entries(mins).filter(([k])=>k!==slot(c));
   const missingOther=others.some(([,n])=>n===null);
   const reserve=others.reduce((s,[,n])=>s+(n||0),0);
   const after=c.total+reserve<=ctx.remaining;
   const essentialsFit=after&&!missingOther;
   const [low,high]=allocation[cat];
   // Transport category target covers both legs, so reserve the other known leg.
   const otherLeg=cat==='Transport'?(mins[c.direction==='out'?'back':'out']||0):0;
   const projected=c.total+otherLeg+(num(ctx.categorySpent[cat])||0);
   const targetFit=projected<=ctx.budget*high;
   const withinBand=targetFit&&projected>=ctx.budget*low;
   let score=(fit?35:0)+(essentialsFit?30:0)+(targetFit?10:0)+(withinBand?3:0);
   const labels=[fit?'Within remaining budget':'Over remaining budget'];
   if(!fit){}else if(!after)labels.push('May leave too little for essentials');
   else if(missingOther)labels.push('Some essential prices are unknown');
   else labels.push('Leaves estimated essential budget');
   if(targetFit)labels.push('Within category target');
   if(purpose&&tags.has(purpose)){score+=12;labels.push('Matches '+ctx.purpose+' preference');}
   if(group&&(tags.has(group)||(group==='family'&&tags.has('family-friendly')))){score+=9;labels.push('Matches '+(ctx.group||ctx.travelGroup)+' group');}
   if(ctx.reactions?.[c.service.id]?.mine==='up'){score+=5;labels.push('Previously liked');}
   if(c.service.isSimulated!==true){const rating=num(c.service.rating);if(rating!==null&&rating>=0&&rating<=5){score+=rating;if(rating>=4.5)labels.push('Highly rated');}}
   return {...c,score,labels,fitsRemaining:fit,essentialsFit,remainingAfter:ctx.remaining-c.total,categoryTargetMax:ctx.budget*high};
  });
  scored.sort((a,b)=>Number(b.fitsRemaining)-Number(a.fitsRemaining)||Number(b.essentialsFit)-Number(a.essentialsFit)||b.score-a.score||a.total-b.total||String(a.service.id).localeCompare(String(b.service.id))||String(a.variantId).localeCompare(String(b.variantId)));
  // Keep one best option per service per leg; no variant flooding.
  const seen=new Set();return scored.filter(c=>{const k=c.service.id+'|'+(c.direction||'');if(seen.has(k))return false;seen.add(k);return true;});
 }
 function shortlist(results,limit=6){
  // Preserve affordability first, then spread across needed slots.
  const out=[],seen=new Set();
  for(const fit of [true,false]){
   const group=results.filter(r=>r.fitsRemaining===fit);
   for(const r of group){const k=slot(r);if(!seen.has(k)&&out.length<limit){out.push(r);seen.add(k);}}
   for(const r of group)if(!out.includes(r)&&out.length<limit)out.push(r);
  }return out;
 }
 function discover(services,reactions={}){
  return (services||[]).filter(s=>supported.includes(s.category)&&s.isActive!==false&&reactions[s.id]?.mine!=='down').map(service=>({service,score:(num(service.rating)||0)+(reactions[service.id]?.mine==='up'?5:0),labels:['Explore this service']})).sort((a,b)=>b.score-a.score||String(a.service.id).localeCompare(String(b.service.id)));
 }
 return {options,basis,quote,rank,assess,shortlist,discover};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=Recommendation;
