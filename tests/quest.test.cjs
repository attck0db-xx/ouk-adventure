const test=require('node:test'),assert=require('node:assert/strict'),M=require('../model.js');
test('all ten quests and five relics are storable after D',()=>{
 const s=Object.assign(M.fresh(),{registered:true,entered:true,scanned:true,runes:[0,2,0,1],harvest:6,fish:2,sold:5,
    friends:[true,true,true,false,false,false,false],grown:Array(6).fill(true)});
 s.bag[5]=1;s.items[0]=true;M.solve(s,1);M.solve(s,0);M.solve(s,2);s.items[4]=true;
 M.collect(s);assert(s.claimed.every(Boolean));assert.equal(M.xp(s),300);assert.equal(s.route,1);
 assert.equal(M.grade(s),'D');s.cloak=3;assert.deepEqual(M.valid(JSON.parse(JSON.stringify(s))),s);
});
