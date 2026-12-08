import {build as bundle} from 'esbuild';
import assert from 'node:assert/strict';
const output=await bundle({entryPoints:['src/game.ts'],bundle:true,platform:'node',format:'esm',write:false});
const game=await import('data:text/javascript;base64,'+Buffer.from(output.outputFiles[0].text).toString('base64'));
const balance=await import('data:text/javascript;base64,'+Buffer.from((await bundle({entryPoints:['src/balance.ts'],bundle:true,platform:'node',format:'esm',write:false})).outputFiles[0].text).toString('base64'));
function test(name,fn){fn();console.log('PASS',name);}
const advance=(s,seconds)=>{for(let i=0;i<Math.round(seconds*10);i++)game.tick(s,.1);};
const lit=()=>{const s=game.freshState();s.keepLevel=3;s.expansions=2;s.creatureLevel=2;s.distance=600;s.elapsed=1300;s.beacon=true;s.beaconAt=1200;return s;};

test('Saves from before chapter 2 load as chapter 1, and chapter 2 fields are validated',()=>{
 const old=JSON.parse(game.serialize(lit()));for(const k of ['chapter','chapter2At','kilnLevel','lensStage','lensAt','kilnBanked'])delete old[k];delete old.resources.moonglass;
 const loaded=game.deserialize(JSON.stringify(old));assert.ok(loaded);assert.equal(loaded.chapter,1);assert.equal(loaded.resources.moonglass,0);assert.equal(loaded.kilnLevel,0);assert.equal(loaded.kilnBanked,false);
 const banked=lit();game.startChapter2(banked);banked.kilnBanked=true;assert.equal(game.deserialize(game.serialize(banked)),null,'no kiln to bank');
 const far={...lit(),distance:1500};assert.ok(game.deserialize(game.serialize(far)),'a beacon save beyond the highlands stays valid');
 const bad=lit();bad.kilnLevel=1;assert.equal(game.deserialize(game.serialize(bad)),null,'chapter 1 cannot own a kiln');
 const early=lit();early.chapter=2;early.lensStage=3;early.lensAt=1250;assert.equal(game.deserialize(game.serialize(early)),null,'the last lens stage needs the shore');
 const noBeacon=game.freshState();noBeacon.chapter=2;assert.equal(game.deserialize(game.serialize(noBeacon)),null);
 const odd=lit();game.startChapter2(odd);odd.distance=1100;odd.lensStage=3;odd.lensAt=0;assert.equal(game.deserialize(game.serialize(odd)),null,'a turned lens needs a time after chapter 2 began');
 odd.lensStage=2;odd.lensAt=1350;odd.elapsed=1400;assert.equal(game.deserialize(game.serialize(odd)),null,'an unturned lens has no time');
 const ok=lit();game.startChapter2(ok);ok.kilnLevel=2;ok.lensStage=1;ok.resources.moonglass=12.5;assert.deepEqual(game.deserialize(game.serialize(ok)),ok);
});
test('Chapter 2 starts only after the beacon, once',()=>{
 const s=game.freshState();assert.equal(game.startChapter2(s),false);assert.equal(game.kilnReason(s),'Light the Crown Beacon first');
 const t=lit();assert.equal(game.startChapter2(t),true);assert.equal(t.chapter2At,t.elapsed);assert.equal(game.startChapter2(t),false);
 assert.match(game.objective(lit()).title,/answering light/);assert.match(game.objective(t).title,/Kiln/);
});
test('The kiln conserves inputs, runs after forges, and reports its own status',()=>{
 const s=lit();game.startChapter2(s);s.resources={stone:2000,essence:2000,runes:2000,moonglass:0};assert.equal(game.upgradeKiln(s),true);
 s.resources={stone:3,essence:0,runes:1,moonglass:0};advance(s,30);
 assert.ok(Math.abs(s.resources.moonglass-1)<1e-8);assert.ok(s.resources.stone<1e-8&&s.resources.runes<1e-8);
 assert.match(game.production(s).kiln.status,/Waiting/);
 // Forges take their inputs before the kiln does.
 const f=lit();game.startChapter2(f);f.kilnLevel=1;f.buildings=[{id:1,kind:'forge',pad:0,level:1}];f.resources={stone:4,essence:3,runes:0,moonglass:0};game.tick(f,.1);
 const rune=game.buildingRate(f,f.buildings[0])*.1,glass=Math.min(game.kilnRate(f)*.1,(4-4*rune)/3,rune);
 assert.ok(glass>0&&glass<rune,'the kiln is limited by the runestones the forge just made');
 assert.ok(Math.abs(f.resources.moonglass-glass)<1e-9&&Math.abs(f.resources.runes-(rune-glass))<1e-9&&Math.abs(f.resources.stone-(4-4*rune-3*glass))<1e-9,'forge first, then kiln');
 const p=lit();game.startChapter2(p);p.kilnLevel=2;p.resources={stone:500,essence:0,runes:500,moonglass:0};
 const preview=game.production(p).rates.moonglass;const before=p.resources.moonglass;game.tick(p,.1);assert.ok(Math.abs((p.resources.moonglass-before)/.1-preview)<1e-9,'preview matches the simulated tick');
});
test('A banked kiln keeps its inputs and can be relit',()=>{
 const s=lit();game.startChapter2(s);assert.equal(game.toggleKiln(s),false,'no kiln yet');s.kilnLevel=2;s.resources={stone:50,essence:0,runes:10,moonglass:0};
 assert.equal(game.toggleKiln(s),true);advance(s,10);assert.equal(s.resources.runes,10);assert.equal(s.resources.moonglass,0);assert.match(game.production(s).kiln.status,/Banked/);s.lensStage=1;assert.match(game.objective(s).title,/Relight/);
 assert.deepEqual(game.deserialize(game.serialize(s)),s);game.toggleKiln(s);advance(s,1);assert.ok(s.resources.moonglass>0);
});
test('Lens stages spend their costs in order and the last one needs the Glass Shore',()=>{
 const s=lit();game.startChapter2(s);s.resources={stone:9999,essence:9999,runes:9999,moonglass:9999};
 assert.equal(game.advanceLens(s),true);assert.equal(game.advanceLens(s),true);assert.equal(s.lensStage,2);
 assert.equal(game.lensReason(s),'Reach the Glass Shore');assert.equal(game.advanceLens(s),false);
 s.distance=balance.REGIONS[3].distance+1;assert.equal(game.advanceLens(s),true);assert.equal(s.lensAt,s.elapsed);assert.equal(game.advanceLens(s),false);
 assert.match(game.objective(s).title,/answers/);
});
test('Sea-glass outcrops add moonglass only on the shore during chapter 2',()=>{
 const s=lit();s.distance=1100;s.outcrops=[{id:50,born:1100,hits:6,side:1}];s.nextId=60;game.gather(s,50);assert.equal(s.resources.moonglass,0);
 game.startChapter2(s);game.gather(s,50,true);assert.equal(s.resources.moonglass,2);game.gather(s,50);assert.equal(s.resources.moonglass,3);
 s.distance=800;s.outcrops[0].born=800;game.gather(s,50);assert.equal(s.resources.moonglass,3);
});
test('A typical chapter 1 ending reaches the end of chapter 2 in about 12–28 minutes without manual gathering',()=>{
 const s=game.freshState(),kinds=['quarry','garden','forge','garden','quarry','forge','watchtower','garden','forge'];
 const free=()=>Array.from({length:game.capacity(s)},(_,i)=>i).find(i=>!s.buildings.some(b=>b.pad===i));
 for(let step=0;step<30000&&!s.beacon;step++){
  if(!s.buildings.length&&s.resources.stone<20)game.gather(s);
  const next=kinds[s.buildings.length];
  if(next&&free()!==undefined)game.build(s,next,free());
  game.upgradeKeep(s);game.expand(s);game.awaken(s);game.activateBeacon(s);
  if(s.buildings.length>=game.capacity(s))for(const b of [...s.buildings].sort((a,b)=>a.level-b.level))if(game.upgradeBuilding(s,b.id))break;
  advance(s,1);
 }
 assert.ok(s.beacon,'chapter 1 completes');const chapter1=s.elapsed/60;
 game.startChapter2(s);
 for(let step=0;step<20000&&s.lensStage<3;step++){
  if(s.kilnLevel<2)game.upgradeKiln(s);
  game.advanceLens(s);
  if(s.lensStage>=1&&s.kilnLevel<3)game.upgradeKiln(s);
  advance(s,1);
 }
 const chapter2=(s.lensAt-s.chapter2At)/60;
 console.log({chapter1:chapter1.toFixed(1),chapter2:chapter2.toFixed(1),distance:Math.round(s.distance),kiln:s.kilnLevel});
 assert.equal(s.lensStage,3);assert.ok(chapter2>=12&&chapter2<=28,`chapter 2 took ${chapter2.toFixed(1)} minutes`);
});
