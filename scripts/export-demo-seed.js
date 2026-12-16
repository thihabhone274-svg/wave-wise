/* Emits SQL; never connects to a database. Only execute on a disposable empty staging schema. */
const {buildDemoRows}=require('../tests/fixtures/phase2_catalog.js');
const rows=buildDemoRows();
const quote=v=>v===null?'NULL':typeof v==='number'?String(v):typeof v==='boolean'?(v?'TRUE':'FALSE'):"'"+(typeof v==='object'?JSON.stringify(v):String(v)).replace(/'/g,"''")+"'";
function generate(){
 const sql=['-- Wave Wise synthetic fixtures; never use on production.','BEGIN;',`DO $$ BEGIN
 IF current_setting('wavewise.demo_seed_allowed',true) IS DISTINCT FROM 'yes' THEN RAISE EXCEPTION 'Explicit disposable database opt-in required'; END IF;
 IF EXISTS (SELECT 1 FROM public.profiles) OR EXISTS (SELECT 1 FROM public.travel_plans) OR EXISTS (SELECT 1 FROM public.plan_items) OR EXISTS (SELECT 1 FROM public.services) OR EXISTS (SELECT 1 FROM public.destinations) OR EXISTS (SELECT 1 FROM public.providers) OR EXISTS (SELECT 1 FROM public.packages) OR EXISTS (SELECT 1 FROM public.service_categories) THEN RAISE EXCEPTION 'Refusing to seed a non-empty catalog or user database'; END IF;
 END $$;`];
 for(const table of ['service_categories','destinations','providers','services','service_variants','restaurant_details','packages','package_inclusions','package_days']){
  for(const row of rows[table]){
   const keys=Object.keys(row);sql.push('INSERT INTO public.'+table+' ('+keys.join(', ')+') VALUES ('+keys.map(k=>quote(row[k])).join(', ')+');');
  }
 }
 sql.push('COMMIT;');return sql.join('\n')+'\n';
}
if(require.main===module)process.stdout.write(generate());
module.exports={generate};
