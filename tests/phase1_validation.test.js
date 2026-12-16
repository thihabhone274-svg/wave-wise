const test=require('node:test'); const assert=require('node:assert/strict');
const P=require('../js/core/phase1.js');
test('strict date validation',()=>{assert.equal(P.nightCount('2026-12-20','2026-12-23'),3); assert.throws(()=>P.nightCount('2026-12-23','2026-12-20')); assert.throws(()=>P.nightCount('2026-02-30','2026-03-05'));});
test('budget zero is preserved',()=>assert.equal(P.planFields({name:'Demo',destination:'demo',startDate:'2026-12-20',endDate:'2026-12-23',travelers:2,budget:0}).budget,0));
test('quantity rejects zero, decimal, empty and negative',()=>{for(const x of [0,1.5,'',-2,NaN])assert.throws(()=>P.positiveInt(x)); assert.equal(P.positiveInt('3'),3);});
test('hotel nights cannot exceed duration',()=>{const p={startDate:'2026-12-20',endDate:'2026-12-23'};assert.equal(P.hotelNights('nights=3',p),3); assert.throws(()=>P.hotelNights('nights=4',p));});
test('explicit transport direction',()=>{assert.equal(P.transportLeg('Transport','back'),'back'); assert.throws(()=>P.transportLeg('Transport',null));});
test('relative dates cross year boundary',()=>assert.equal(P.dateOffset(3,new Date(2026,11,30,12)),'2027-01-02'));
