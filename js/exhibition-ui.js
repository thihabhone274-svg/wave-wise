/* Offline demo controller. All output uses textContent. */
(async()=>{
 const $=id=>document.getElementById(id), fmt=n=>Number(n).toLocaleString('en-US')+' MMK';
 const node=(tag,text,cls)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;if(cls)el.className=cls;return el;};
 try{
  const catalog=await Exhibition.catalog(buildDemoRows(),loadCloudCatalog);
  const list=scenarios();let current;
  const titles=['Solo budget traveller','Couple vacation','Family trip','Friends adventure','Business traveller','Insufficient budget'];
  for(const [i,s] of list.entries()){const o=node('option',titles[i]);o.value=s.id;$('scenario').append(o);}
  function start(){const s=list.find(x=>x.id===$('scenario').value)||list[0];current=Exhibition.session(catalog,s,Recommendation);$('search').value='';$('summary').hidden=true;render();}
  function render(){const p=current.get(),a=current.assess(),dest=catalog.destinations.find(x=>x.id===p.destination);
   $('context').textContent=[dest?.name||p.destination,p.travelers+' travellers',p.nights+' nights',p.purpose].join(' · ');
   $('budget').textContent=fmt(p.budget);$('spent').textContent=fmt(p.spent);$('remaining').textContent=fmt(p.budget-p.spent);$('remaining').classList.toggle('warning',p.spent>p.budget);
   $('assessment').textContent=(a.status==='over'?'Known missing essentials exceed remaining budget.':a.status==='unknown'?'Some essential costs are unknown.':'Known missing essentials may fit the remaining budget.')+' Minimum estimated missing essentials: '+fmt(a.minimum);
   $('assessment').classList.toggle('warning',a.status==='over');
   const q=$('search').value.trim(), all=current.recs(), matching=q?all.filter(r=>ProductUX.match({...r.service,name:r.service.name+' '+r.variantName+' '+(r.direction==='out'?'outbound':r.direction==='back'?'return':'')},q)):all;
   const cards=$('recommendations');cards.replaceChildren();
   for(const r of Recommendation.shortlist(matching,q?12:9)){
    const card=node('article',null,'card');card.append(node('small',r.service.category+(r.direction?' · '+(r.direction==='out'?'Outbound':'Return'):'')),node('h3',r.service.name),node('small',r.variantName),node('strong',fmt(r.total)),node('small',r.quantity+' '+r.unit+(r.service.category==='Hotel'?' × '+r.nights+' nights':'')));
    const ul=node('ul');for(const label of r.labels.slice(0,4))ul.append(node('li',label));card.append(ul);
    const button=node('button',r.fitsRemaining?'Add option':'Add over-budget option');button.type='button';button.onclick=()=>{try{current.add(r.service.id,r.variantId,r.direction);render();}catch(e){$('error').textContent=e.message;}};card.append(button);cards.append(card);
   }
   if(!cards.children.length)cards.append(node('p','No matching recommendations. Change search or reset the trip.'));
   const items=$('items');items.replaceChildren();if(!p.items.length)items.append(node('p','No selected services yet.'));
   for(const item of p.items){const row=node('div',null,'row'),desc=node('div');desc.append(node('strong',item.name),node('div',item.qty+' units · '+fmt(item.cost),'muted'));if(item.direction)desc.append(node('small',item.direction==='out'?'Outbound':'Return'));const b=node('button','Remove');b.type='button';b.onclick=()=>{current.remove(item.id);render();};row.append(desc,b);items.append(row);}
   if(!$('summary').hidden)preview();
  }
  function preview(){const p=current.get();$('summary').value=ProductUX.shareText(p,catalog.destinations.find(x=>x.id===p.destination)?.name,{group:true,budget:true,itinerary:true},i=>i.cost);$('summary').hidden=false;}
  $('scenario').onchange=start;$('reset').onclick=start;$('search').oninput=render;$('preview').onclick=preview;
  $('theme').onclick=()=>{const night=document.documentElement.dataset.theme==='night';document.documentElement.dataset.theme=night?'day':'night';$('theme').textContent=night?'Ocean Night':'Coastal Daylight';};
  start();
 }catch(e){$('error').textContent='Demo could not start: '+e.message;}
})();
