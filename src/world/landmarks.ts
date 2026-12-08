import * as THREE from 'three';
import { M, box, cyl, mesh, rock, beam, consolidate, rand, sphere } from '../art';
import { blendColor, regionAt, floodAt, surfaceHeight, waterfallSites, cliffShift, WATER_LEVEL, SECTION_SIZE } from './terrain';
import { waterfall } from './water';
import { fracturedRock, geologyMaterial } from './geology';
export function mountain(root:THREE.Group,x:number,z:number,height:number,radius:number,region:number,seed:number,layer:number){
    const rng=rand(seed),p:number[]=[],c:number[]=[],rings:number[][][]=[];
    const broad=rng()>.5, skew=(rng()-.5)*radius*.75;
    const levels=[[-.2,1],[.12,.95],[.4,broad?.85:.64],[.73,broad?.56:.30],[1,broad?.23:.025]];
    for(let j=0;j<levels.length;j++){
        const ring=[];for(let i=0;i<11;i++){const a=i/11*Math.PI*2,r=radius*levels[j][1]*(.8+rng()*.35);ring.push([x+Math.cos(a)*r+skew*j/4,levels[j][0]*height+14+(j===0?0:Math.sin(a*2+seed)*height*(j===4?.012:.065)+(rng()-.5)*height*(j===4?.015:.065)),z+Math.sin(a)*r]);}rings.push(ring);
    }
    const base=blendColor(0x5e847f,0xad816d,0x657b9c,region).lerp(new THREE.Color(0xb3c8c4),layer*.18);
    const cap=blendColor(0xc4d3c5,0xdbb894,0xd5e1e4,region);
    for(let j=0;j<rings.length-1;j++)for(let i=0;i<11;i++)for(const tri of [[rings[j][i],rings[j+1][i],rings[j][(i+1)%11]],[rings[j][(i+1)%11],rings[j+1][i],rings[j+1][(i+1)%11]]]){
        const shade=.83+rng()*.25;
        for(const v of tri){p.push(...v);const color=base.clone().lerp(cap,THREE.MathUtils.smoothstep(v[1],height*.7+14,height*.94+14)).multiplyScalar(shade);c.push(color.r,color.g,color.b);}
    }
    const summit=[x+skew,height*(broad?1.06:1.025)+14,z];
    for(let i=0;i<11;i++) {
        const shade=.91+rng()*.13;
        for(const v of [rings[4][i],summit,rings[4][(i+1)%11]]) {
            p.push(...v);const color=cap.clone().multiplyScalar(shade);c.push(color.r,color.g,color.b);
        }
    }
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();
    const m=new THREE.Mesh(g,mountainMaterial);m.name='Layered mountain ridge';root.add(m);
}
const mountainMaterial=new THREE.MeshStandardMaterial({vertexColors:true,roughness:1});
const cliffStone=new THREE.MeshStandardMaterial({color:0x70867c,roughness:1});
const ruinStone=new THREE.MeshStandardMaterial({color:0xbcbda3,roughness:.95});
const canyonStone=new THREE.MeshStandardMaterial({color:0xb67b55,roughness:1});
const moonStone=new THREE.MeshStandardMaterial({color:0x97acbb,roughness:.75});
function archShape(outer:number,inner:number){const s=new THREE.Shape();s.absarc(0,0,outer,0,Math.PI,false);s.absarc(0,0,inner,Math.PI,0,true);s.closePath();return s;}
function aqueduct(root:THREE.Group,origin:number,x:number,z:number){
    const g=new THREE.Group();root.add(g);const top=27,spacing=6.8;
    for(let i=0;i<7;i++){
        const xx=x+i*spacing,base=surfaceHeight(origin+xx,z)-.8;
        box(g,ruinStone,xx,(base+top-3.4)/2,z,1.1,top-3.4-base,1.9);
        box(g,cliffStone,xx,top-3.4,z,1.65,.48,2.3);
        box(g,ruinStone,xx,base+.5,z,1.8,1.8,2.6);
        if(i<6){mesh(g,new THREE.ExtrudeGeometry(archShape(3.95,2.82),{depth:1.6,bevelEnabled:false,curveSegments:16}),ruinStone,xx+spacing/2,top-3.4,z-.8);box(g,cliffStone,xx+spacing/2,top+.18,z,spacing,.5,2.15);}
        if(i<5){box(g,ruinStone,xx+2,top+.85,z-.9,4,.85,.24);box(g,ruinStone,xx+2,top+.85,z+.9,4,.85,.24);}
        if(i%2===0)rock(g,M.moss,xx,base+1,z+.8,.8,.2,1.0);
    }
    // Broken end and scattered masonry explain the ruin's age.
    for(let i=0;i<5;i++)rock(g,ruinStone,x+44+i, surfaceHeight(origin+x+44+i,z)+.4,z+(i%2)*1.7,1.3,.6,.9);
    consolidate(g);g.name='The Old Kings Aqueduct';
}
function canyonArch(root:THREE.Group,origin:number,x:number,z:number){
    const g=new THREE.Group();root.add(g);const base=surfaceHeight(origin+x,z)-1;
    for(const side of [-1,1]) {
        const xx=x+side*10,ground=surfaceHeight(origin+xx,z)-1.5;
        mesh(g,fracturedRock(origin+side*127, new THREE.Color(0xb67b55),1),geologyMaterial,
            xx,ground,z,8.8,base+14-ground,7.5);
        for(let i=0;i<3;i++) {
            const sx=xx+side*(3+i*.6),sz=z+2+i;
            mesh(g,fracturedRock(origin+side*421+i,new THREE.Color(0xaa795a),2),geologyMaterial,
                sx,surfaceHeight(origin+sx,sz)-.3,sz,1.8+i*.4,.8+i*.35,1.8);
        }
    }
    const weatheredArch=new THREE.Shape();
    for(let i=0;i<=16;i++){const a=i/16*Math.PI,r=13+Math.sin(i*1.7)*.8;const xx=Math.cos(a)*r,yy=Math.sin(a)*r;if(i===0)weatheredArch.moveTo(xx,yy);else weatheredArch.lineTo(xx,yy);}
    for(let i=16;i>=0;i--){const a=i/16*Math.PI,r=8+Math.sin(i*2.1)*.45;weatheredArch.lineTo(Math.cos(a)*r,Math.sin(a)*r);}
    weatheredArch.closePath();
    mesh(g,new THREE.ExtrudeGeometry(weatheredArch,{depth:5,bevelEnabled:true,bevelSize:.35,bevelThickness:.5,bevelSegments:1}),canyonStone,x,base+9,z-2.5);
    const observatory=new THREE.Group();g.add(observatory);observatory.position.set(x+22,surfaceHeight(origin+x+22,z-4)-1,z-4);
    mesh(observatory,new THREE.CylinderGeometry(5.8,10,12,7),canyonStone,0,6,0);
    for(const y of [2,5,8,11])cyl(observatory,ruinStone,0,y,0,9.5-y*.28,.15);
    cyl(observatory,ruinStone,0,12,0,5.0,.75);
    for(let i=0;i<8;i++){const a=i/8*Math.PI*2;cyl(observatory,ruinStone,Math.cos(a)*3.5,14,Math.sin(a)*3.5,.26,4);}
    const ring=mesh(observatory,new THREE.TorusGeometry(3,.12,6,36),M.brass,0,17,0);ring.rotation.x=.8;
    consolidate(g);g.name='Sandstone arch and mesa observatory';
}
export const sanctuaryGlow=new THREE.MeshStandardMaterial({color:0x8ed5cc,emissive:0x4aa7a0,emissiveIntensity:.35,roughness:.5});
function sanctuary(root:THREE.Group,origin:number,x:number,z:number){
    const g=new THREE.Group();root.add(g);const base=surfaceHeight(origin+x,z);
    const foundation=fracturedRock(origin+Math.floor(x)*713,new THREE.Color(0x8197a9),1);
    const vertices=foundation.attributes.position;
    for(let i=0;i<vertices.count;i++)if(vertices.getY(i)>.9)vertices.setY(i,.94);
    foundation.computeVertexNormals();
    mesh(g,foundation,geologyMaterial,x,base-4,z,26,12.4,20);cyl(g,moonStone,x,base+8,z,8,.9);
    for(let i=0;i<10;i++){const a=i/10*Math.PI*2;const xx=x+Math.cos(a)*6,zz=z+Math.sin(a)*6;cyl(g,moonStone,xx,base+12,zz,.45,8);box(g,moonStone,xx,base+16,zz,1.4,.6,1.4);}
    const ring=mesh(g,new THREE.TorusGeometry(6,.38,6,50),moonStone,x,base+16.5,z);ring.rotation.x=Math.PI/2;
    const crystal=mesh(g,new THREE.OctahedronGeometry(2.1),sanctuaryGlow,x,base+11,z,1,2,1);
    crystal.userData.sanctuary=true;consolidate(g);g.name='Sanctuary above the cloud sea';
}
// Chapter 2: the Glass Shore. Sea stacks give the open water depth, ruined lighthouses
// stand on headlands, and one intact lighthouse, the Answering Light, waits at 1,250 m.
export const ANSWERING_LIGHT = 1250;
export const answeringLamp = new THREE.MeshStandardMaterial({ color: 0xfff1c4, emissive: 0xffd889, emissiveIntensity: .4, roughness: .3 });
const lighthouseStone = new THREE.MeshStandardMaterial({ color: 0xd9d0bb, roughness: .9 });
const lighthouseBand = new THREE.MeshStandardMaterial({ color: 0x9c5446, roughness: .85 });
const shoreRuin = new THREE.MeshStandardMaterial({ color: 0xb3aa9b, roughness: .95 });
const STACK = 0x8a8494, HEADLAND = 0x96907f;
function tower(g:THREE.Group,x:number,base:number,z:number,height:number,radius:number,material:THREE.Material,bands?:THREE.Material){
    // A gently tapering stack of drums; alternate drums take the band colour.
    const drums=Math.max(3,Math.round(height/2.2));
    for(let i=0;i<drums;i++){
        const t=i/drums,h=height/drums,r0=radius*(1-t*.28),r1=radius*(1-(t+1/drums)*.28);
        mesh(g,new THREE.CylinderGeometry(r1,r0,h,14),bands&&i%2?bands:material,x,base+h*(i+.5),z);
    }
    return base+height;
}
function shoreLandmarks(root:THREE.Group,origin:number){
    const rng=rand(origin*919+5),g=new THREE.Group();root.add(g);g.name='Glass Shore stacks and lighthouses';
    for(let cluster=0;cluster<3;cluster++){
        const cx=(rng()-.5)*80,cz=-(72+cluster*58+rng()*30),count=2+Math.floor(rng()*3);
        for(let k=0;k<count;k++){
            const h=5+rng()*13*(k?0.7:1),w=2.2+rng()*3.6,x=cx+(rng()-.5)*16,z=cz+(rng()-.5)*14;
            mesh(g,fracturedRock(origin*31+cluster*7+k,new THREE.Color(STACK).offsetHSL(0,0,(rng()-.5)*.08),k%2),geologyMaterial,x,WATER_LEVEL-2,z,w,h+2,w*(.7+rng()*.5)).rotation.y=rng()*3;
        }
    }
    const lx=-ANSWERING_LIGHT-origin;
    if(Math.abs(lx)<SECTION_SIZE/2){
        const z=-112,top=WATER_LEVEL+7;
        mesh(g,fracturedRock(origin+4441,new THREE.Color(HEADLAND),1),geologyMaterial,lx,WATER_LEVEL-3,z,26,10,20);
        box(g,shoreRuin,lx+5,top+1,z+3,7,2,5);box(g,lighthouseBand,lx+5,top+2.6,z+3,7.6,1.2,5.6); // keeper's house
        const crown=tower(g,lx,top,z,24,2.7,lighthouseStone,lighthouseBand);
        const gallery=mesh(g,new THREE.CylinderGeometry(2.6,2.6,.35,18),M.iron,lx,crown+.15,z);gallery.name='Gallery';
        mesh(g,new THREE.TorusGeometry(2.45,.07,6,36),M.iron,lx,crown+1.1,z).rotation.x=Math.PI/2;
        cyl(g,answeringLamp,lx,crown+1.6,z,1.55,2.6);
        mesh(g,new THREE.ConeGeometry(2.1,2.4,14),M.roofDark,lx,crown+4.1,z);
        sphere(g,M.brass,lx,crown+5.4,z,.3,.3,.3);
    } else if(Math.abs(Math.round(origin/SECTION_SIZE))%2===1){
        // A ruined lighthouse on a low headland: the broken top shows how old the coast's lights are.
        const x=(rng()-.5)*40,z=-(56+rng()*10),top=WATER_LEVEL+3.2;
        mesh(g,fracturedRock(origin+2213,new THREE.Color(HEADLAND),1),geologyMaterial,x,WATER_LEVEL-2.5,z,14,5.8,11);
        const crown=tower(g,x,top,z,9+rng()*4,1.9,shoreRuin);
        for(let i=0;i<5;i++){const a=i/5*Math.PI*2+rng();box(g,shoreRuin,x+Math.cos(a)*1.3,crown+.3+rng()*.9,z+Math.sin(a)*1.3,.7,.6+rng()*1.2,.5).rotation.y=a;}
        for(let i=0;i<4;i++)box(g,shoreRuin,x+3+rng()*3,top+.2,z+(rng()-.5)*4,.8+rng(),.5,.6+rng()).rotation.y=rng()*3;
    }
    consolidate(g);
}
export function landmarks(root:THREE.Group,origin:number,fallMaterial:THREE.Material,poolMaterial:THREE.Material){
    const rng=rand(origin*331+77),r=regionAt(origin),falls=waterfallSites(origin);
    
    for(const side of [-1,1])for(let layer=0;layer<3;layer++)for(let i=0;i<2;i++){
        const x=-36+i*57+(rng()-.5)*12,z=side*(150+layer*82),region=regionAt(origin+x);
        if(side<0&&floodAt(origin+x)>.5)continue; // open sea to the horizon
        mountain(root,x,z,28+layer*19+rng()*18+THREE.MathUtils.clamp(region-1,0,1)*12,33+layer*10,region,origin+side*721+layer*19+i,layer);
    }
    const cliffs=new THREE.Group();root.add(cliffs);
    
    for (const side of [-1, 1]) for (let bandIndex = 0; bandIndex < 3; bandIndex++) {
        const band = [55, 63, 72][bandIndex];
        // Leave open grassy shelves between outcrop groups. Wide buttresses,
        // narrow fractured fins and low talus have different silhouettes.
        for (let cluster = 0; cluster < 5; cluster++) {
            const center = -42 + cluster * 19 + (rng() - .5) * 13;
            if (rng() < .18) continue;
            const count = 1 + Math.floor(rng() * 3);
            for (let j = 0; j < count; j++) {
                const x = center + (j - (count - 1) / 2) * (3 + rng() * 3), gx = origin + x;
                const w = 3.5 + rng() * 6.5;
                if (Math.abs(x) + w * .7 > 47) continue;
                if (waterfallSites(origin, side).some(([site,width]) => Math.abs(site-x)<width*.7+w+1.8)) continue;
                if (side < 0 && floodAt(gx) > 0) continue; // the flooded valley has no cliff bands
                const shift=cliffShift(gx,side), z=side*(band-shift);
                const top=surfaceHeight(gx,side*(band+3-shift));
                const bottom=surfaceHeight(gx,side*(band-3-shift));
                const height=Math.max(2,top-bottom)+1+rng()*1.8;
                const color=blendColor(0x63796b,0xad7454,0x718797,regionAt(gx));
                const formation=mesh(cliffs,fracturedRock(origin*373+side*731+bandIndex*89+cluster*7+j,color,j%3),
                    geologyMaterial,x,bottom-1.5,z,w*(j%3===0?1.4:j%3===2?1.5:1),height*(j%3===2?.52:.93),3+rng()*3);
                formation.rotation.y=(rng()-.5)*.6;
                if (r<.7 && rng()>.5) rock(cliffs,M.moss,x,top-.15,z+side*1.6,w*.28,.1,.65);
                // Fallen shards accumulate at the foot of selected formations.
                if(j===0)for(let k=0;k<2;k++) {
                    const xx=x+(rng()-.5)*w,zz=z-side*(3+rng()*2),size=.7+rng()*1.5;
                    mesh(cliffs,fracturedRock(origin+cluster*23+k+bandIndex*331,color,2),geologyMaterial,
                        xx,surfaceHeight(origin+xx,zz)-.3,zz,size*1.8,size*.7,size);
                }
            }
        }
    }
    consolidate(cliffs);
    // Features live at fixed route coordinates; upcoming biomes enter the view naturally.
    if(r<.65){
        const major = Math.round(origin / 96) % 3 === 0;
        for(const side of [-1,1]){
            for(const [x,w] of waterfallSites(origin,side)) waterfall(root,origin,x,side,w,fallMaterial,poolMaterial);
            if (major && side<0) aqueduct(root,origin,-36,side*84);
        }
    }else if(r<1.5){
        if(Math.abs(Math.round(origin/96))%2===1){canyonArch(root,origin,-10,-87);canyonArch(root,origin,8,91);}
        for(const side of [-1,1]){const [x,w]=waterfallSites(origin,side)[0];waterfall(root,origin,x,side,w,fallMaterial,poolMaterial);}
    }else if(r>=2.5){
        shoreLandmarks(root,origin);
        const [x,w]=waterfallSites(origin,1)[0];waterfall(root,origin,x,1,w,fallMaterial,poolMaterial);
    }else{
        if(Math.abs(Math.round(origin/96))%2===0){if(floodAt(origin-12)<=0)sanctuary(root,origin,-12,-88);sanctuary(root,origin,18,94);}
        for(const side of [-1,1]){const [x,w]=waterfallSites(origin,side)[0];if(side<0&&floodAt(origin+x)>0)continue;waterfall(root,origin,x,side,w,fallMaterial,poolMaterial);}
        const crystals=new THREE.Group();root.add(crystals);
        for(let i=0;i<12;i++){const x=(rng()-.5)*84,z=(i%2?1:-1)*(12+rng()*8);mesh(crystals,new THREE.OctahedronGeometry(.4+rng()*.55),M.rune,x,surfaceHeight(origin+x,z)+.3,z,.6,1.5,.6);}
        consolidate(crystals);
    }
}
