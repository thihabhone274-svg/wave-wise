/* Shared Phase 1 validation. */
const Phase1 = (() => {
function validDate(s){return typeof s==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s+"T00:00:00Z").toISOString().slice(0,10)===s}
function positiveInt(v,label="Quantity"){if(v===""||v==null||!Number.isSafeInteger(Number(v))||Number(v)<1||Number(v)>2147483647)throw Error(label+" must be a positive whole number.");return Number(v)}
function moneyValue(v){if(v===""||v==null||!Number.isFinite(Number(v))||Number(v)<0)throw Error("Budget or price must be a non-negative number.");return Number(v)}
function nightCount(start,end){if(!validDate(start)||!validDate(end)||end<start)throw Error("Choose a valid date range (end on or after start).");return (Date.parse(end)-Date.parse(start))/86400000}
function planFields(meta){nightCount(meta.startDate,meta.endDate);if(!String(meta.name||"").trim())throw Error("Enter a trip name.");if(!meta.destination)throw Error("Choose a destination.");return {...meta,name:String(meta.name).trim(),travelers:positiveInt(meta.travelers,"Travellers"),budget:moneyValue(meta.budget)}}
function hotelNights(notes,plan){const m=typeof notes==="string"&&/^nights=(\d+)$/.exec(notes);if(!m)throw Error("Choose valid hotel nights.");const n=positiveInt(m[1],"Nights");if(n>nightCount(plan.startDate,plan.endDate))throw Error("Hotel nights cannot exceed the trip duration.");return n}
function transportLeg(category,leg){if(category==="Transport"&&!["out","back"].includes(leg))throw Error("Choose outbound or return.");return leg||null}
function dateOffset(days,now=new Date()){let d=new Date(now.getTime());d.setDate(d.getDate()+days);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
return {validDate,positiveInt,moneyValue,nightCount,planFields,hotelNights,transportLeg,dateOffset};
})();
if(typeof module !== 'undefined' && module.exports) module.exports=Phase1;
