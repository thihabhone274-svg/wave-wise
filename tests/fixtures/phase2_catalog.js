/* Offline/staging-only educational fixtures. No customer or provider data. */
const DESTINATIONS=[
 ['ngwe-saung','Ngwe Saung','Ayeyarwady',16.87,94.39,1],
 ['chaung-tha','Chaung Tha','Ayeyarwady',16.95,94.45,0.9],
 ['ngapali','Ngapali','Rakhine',18.43,94.32,1.25],
 ['kanthaya','Kanthaya','Rakhine',17.61,94.55,1.05]
];
const CATEGORIES=[['accommodation','Accommodation'],['transportation','Transportation'],['activity','Activity'],['restaurant','Restaurant'],['package','Package']];
const round=n=>Math.round(n/1000)*1000;
function buildDemoRows(){
 let seq=0;
 const id=()=> 'd3000000-0000-4000-8000-'+String(++seq).padStart(12,'0');
 const tables={service_categories:[],destinations:[],providers:[],amenities:[],service_amenities:[],service_variants:[],restaurant_details:[],services:[],packages:[],package_inclusions:[],package_days:[]};
 const categories={};
 CATEGORIES.forEach(([slug,name],i)=>{const category_id=id();categories[slug]=category_id;tables.service_categories.push({category_id,slug,name,sort_order:i,is_active:true});});
 for(const [slug,name,region,lat,lng,mult] of DESTINATIONS){
  const destination_id=id();
  tables.destinations.push({destination_id,slug:'demo-'+slug,name:'[DEMO] '+name,region,map_center_lat:lat,map_center_lng:lng,description:'Fictional educational travel catalog; not current travel advice.',is_active:true});
  const providers={};
  for(const type of ['hotel','bus','private-transfer','activity','restaurant','package']){
   const provider_id=id();providers[type]=provider_id;
   tables.providers.push({provider_id,slug:'demo-'+slug+'-'+type,provider_name:'[DEMO] '+name+' '+type,provider_type:type,official_website_url:'https://example.invalid/wavewise-demo',is_verified:false,is_active:true});
  }
  function service(key,title,category,type,price,unit,tags,basis,active=true){
   const service_id=id(), p=round(price*mult);
   const row={service_id,slug:'demo-'+slug+'-'+key,provider_id:providers[type],destination_id,category_id:categories[category],service_name:'[DEMO] '+title,pricing_type:basis==='per_vehicle_per_way'?'per_stay':basis,price_from:p,price_to:p,price_unit:unit,review_count:0,official_url:'https://example.invalid/wavewise-demo',short_description:'Simulated listing — no real availability or provider endorsement.',location_text:name+' (illustrative location)',details:{is_simulated:true,context_tags:tags,pricing_basis:basis,price_verified:false},is_active:active};
   // Exact businesses/coordinates are deliberately not invented.
   tables.services.push(row); return row;
  }
  function variant(s,label,price,capacity,variant_type,extra={}){
   const row={variant_id:id(),service_id:s.service_id,variant_name:label,price:round(price*mult),price_unit:s.price_unit,capacity,variant_type,is_active:true,sort_order:tables.service_variants.filter(v=>v.service_id===s.service_id).length,...extra};
   tables.service_variants.push(row);s.price_to=Math.max(s.price_to,row.price);return row;
  }
  const hotels=[
   ['single','Sandpath Budget Stay',30000,1,45000,2,['budget','solo','relaxation']],
   ['double','Tide Garden Inn',45000,2,70000,3,['budget','couple','family']],
   ['seaview','Blue Horizon Retreat',85000,2,115000,3,['relaxation','couple','beachfront']],
   ['triple','Palm Court Lodge',95000,3,140000,4,['family','friends']],
   ['family','Shell Bay Family Stay',150000,4,200000,6,['family','family-friendly','relaxation']],
   ['business','Harbour Work Retreat',110000,2,145000,2,['business','wifi','quiet']],
   ['villa','Suncrest Beach Villas',260000,6,320000,8,['luxury','friends','family']]
  ];
  for(const [key,title,base,cap,upper,upperCap,tags] of hotels){
   const s=service(key,title,'accommodation','hotel',base,'MMK/room/night',tags,'per_night');
   variant(s,'Standard room',base,cap,'room',{is_default:true});variant(s,'Larger room',upper,upperCap,'room');
  }
  const transport=[
   ['bus','Coastal Economy Coach','bus',20000,40,'per_way_per_person',['budget','family'],'07:00:00','12:00:00','13:00:00','18:00:00'],
   ['vip','Coastal Comfort Coach','bus',35000,30,'per_way_per_person',['business','comfort'],'08:00:00','13:00:00','14:00:00','19:00:00'],
   ['sedan','Private Coast Sedan','private-transfer',180000,3,'per_vehicle_per_way',['business','couple','flexible'],'09:00:00','14:00:00','10:00:00','15:00:00'],
   ['van','Private Coast Van','private-transfer',250000,7,'per_vehicle_per_way',['family','friends','flexible'],'07:30:00','12:30:00','14:30:00','19:30:00']
  ];
  for(const [key,title,type,price,cap,basis,tags,outStart,outEnd,backStart,backEnd] of transport){
   const s=service(key,title,'transportation',type,price,basis==='per_vehicle_per_way'?'MMK/vehicle/way':'MMK/person/way',tags,basis);
   variant(s,'Outbound — illustrative',price,cap,'schedule',{departure_time:outStart,arrival_time:outEnd,duration_minutes:300,notes:'direction=out',vehicle_type:type,is_default:true});
   variant(s,'Return — illustrative',price,cap,'schedule',{departure_time:backStart,arrival_time:backEnd,duration_minutes:300,notes:'direction=back',vehicle_type:type});
  }
  const activities=[
   ['walk','Beach Walk',0,60,'09:00:00','10:00:00',['relaxation','budget','family']],
   ['kayak','Coastal Kayaking',15000,60,'09:30:00','10:30:00',['adventure','friends']],
   ['snorkel','Snorkelling Session',35000,120,'10:00:00','12:00:00',['adventure','friends']],
   ['cruise','Sunset Cruise',45000,90,'16:30:00','18:00:00',['couple','relaxation']],
   ['picnic','Beach Picnic',20000,120,'12:00:00','14:00:00',['family','family-friendly']],
   ['spa','Relaxation Spa',60000,60,'15:00:00','16:00:00',['relaxation','business']]
  ];
  for(const [key,title,price,duration,start,end,tags] of activities){
   const s=service(key,title,'activity','activity',price,'MMK/person',tags,price===0?'free':'per_person');
   variant(s,'Scheduled session',price,12,'activity_option',{start_time:start,end_time:end,duration_minutes:duration,is_default:true});
  }
  for(const [key,title,price,cuisine,tags] of [
    ['seafood','Coastal Seafood Kitchen',15000,'Seafood',['family','local-food']],
    ['tea','Morning Tea House',5000,'Myanmar',['budget','local-food']],
    ['veggie','Green Plate Cafe',12000,'Vegetarian',['vegetarian','family']],
    ['dinner','Sunset Dining Room',24000,'Fusion',['couple','relaxation']]
  ]){
   const s=service(key,title,'restaurant','restaurant',price,'MMK/dish (reference)',tags,'per_dish_reference');
   tables.restaurant_details.push({service_id:s.service_id,cuisine,price_note:'Simulated per-dish estimate; excluded from planned cost.'});
  }
  for(const [key,title,price,days,nights,badge] of [['weekend','Weekend Escape',180000,3,2,'Budget'],['family','Family Beach Break',350000,4,3,'Family Friendly'],['luxury','Coastal Retreat',600000,4,3,'Luxury']]){
   const package_id=id();
   tables.packages.push({package_id,slug:'demo-'+slug+'-package-'+key,provider_id:providers.package,destination_id,package_name:'[DEMO] '+title,short_description:'Fictional package, reference only.',duration_days:days,duration_nights:nights,price_from:round(price*mult),price_unit:'MMK/person',badge_label:badge,review_count:0,official_url:'https://example.invalid/wavewise-demo',is_active:true});
   ['Accommodation','Illustrative return transport','Selected activities'].forEach((label,i)=>tables.package_inclusions.push({inclusion_id:id(),package_id,label,sort_order:i}));
   for(let i=1;i<=days;i++)tables.package_days.push({package_day_id:id(),package_id,day_no:i,title:i===1?'Arrival':i===days?'Return':'Coastal exploration',sort_order:i});
  }
 }
 return tables;
}
function scenarios(date='2026-12-20'){
 const end=(n)=>{const d=new Date(date+'T00:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);};
 return [
 ['solo','chaung-tha',1,2,180000,'Solo','Relaxation',['single','bus','walk'],true],
 ['couple','ngwe-saung',2,3,700000,'Couple','Relaxation',['seaview','bus','cruise'],true],
 ['family','ngwe-saung',5,3,1200000,'Family','Relaxation',['double','bus','picnic'],true],
 ['friends','ngapali',6,2,1000000,'Friends','Adventure',['triple','bus','kayak'],true],
 ['business','kanthaya',1,2,650000,'Solo','Business',['business','vip','walk'],true],
 ['insufficient','chaung-tha',4,3,120000,'Family','Relaxation',['double','bus','walk'],false]
 ].map(([key,dest,travelers,nights,budget,travelGroup,purpose,choices,expectedFeasible])=>({id:'demo-'+key,name:'[DEMO] '+key,destination:'demo-'+dest,travelers,nights,budget,travelGroup,purpose,startDate:date,endDate:end(nights),choices:choices.map(x=>'demo-'+dest+'-'+x),expectedFeasible}));
}
// Independent reference calculation, not the application's recommendation engine.
function referenceCost(t,s){
 const cost=s.choices.map(slug=>{
  const service=t.services.find(x=>x.slug===slug);
  const variant=t.service_variants.find(x=>x.service_id===service.service_id&&x.is_default);
  const basis=service.details.pricing_basis;
  if(basis==='per_night')return variant.price*Math.ceil(s.travelers/variant.capacity)*s.nights;
  if(basis==='per_way_per_person')return variant.price*s.travelers*2;
  if(basis==='per_vehicle_per_way')return variant.price*Math.ceil(s.travelers/variant.capacity)*2;
  if(basis==='per_person')return variant.price*s.travelers;
  if(basis==='free')return 0;
  throw Error('Unsupported fixture basis: '+basis);
 });
 return {cost,total:cost.reduce((a,b)=>a+b,0)};
}
if(typeof module!=='undefined')module.exports={buildDemoRows,scenarios,referenceCost};
