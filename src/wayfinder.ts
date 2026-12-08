import * as THREE from 'three';
import { M, box, cyl, mesh, sphere, beam } from './art';
import type { GameState } from './game';
// Chapter 2 fittings on Morrow's platform: the Glass Kiln (three levels) at the rear,
// and the Wayfinder Lens (three stages) on the Crown Beacon at the front.
const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const BEACON = v(-2.75, 4.35, 0), KILN_AT = v(3.12, 4.38, -.95);
export const glassMaterial = new THREE.MeshStandardMaterial({ color: 0xbfe8df, emissive: 0x58c9b8, emissiveIntensity: .35, roughness: .15, metalness: .1, transparent: true, opacity: .72 });
const ember = new THREE.MeshStandardMaterial({ color: 0xffc27a, emissive: 0xff8a3d, emissiveIntensity: 1.4, roughness: .5 });
const kilnClay = new THREE.MeshStandardMaterial({ color: 0xc9a27e, roughness: .9 });
export function createWayfinder(root: THREE.Group) {
    const kiln = new THREE.Group(); kiln.name = 'Glass Kiln'; kiln.position.copy(KILN_AT); root.add(kiln);
    const levels = [new THREE.Group(), new THREE.Group(), new THREE.Group()];
    levels.forEach(l => kiln.add(l));
    // Level 1: a squat bottle kiln on a stone plinth with a glowing mouth facing the camera side.
    const [k1, k2, k3] = levels;
    cyl(k1, M.stoneDark, 0, .1, 0, .62, .2);
    cyl(k1, kilnClay, 0, .52, 0, .5, .66);
    sphere(k1, kilnClay, 0, .86, 0, .5, .38, .5);
    cyl(k1, kilnClay, 0, 1.25, 0, .17, .5);
    cyl(k1, M.brass, 0, 1.52, 0, .21, .05);
    for (const y of [.3, .74]) cyl(k1, M.brass, 0, y, 0, .515, .035);
    const mouth = box(k1, ember, 0, .42, -.46, .26, .3, .06);
    box(k1, M.stoneDark, 0, .6, -.47, .34, .06, .08);
    box(k1, M.wood, .62, .18, .1, .34, .16, .22).rotation.y = .3; // fuel stack
    // Level 2: a side annealing chamber and a bellows.
    cyl(k2, kilnClay, -.55, .38, .45, .3, .46);
    sphere(k2, kilnClay, -.55, .62, .45, .3, .2, .3);
    box(k2, ember, -.55, .32, .17, .14, .16, .04);
    box(k2, M.darkWood, .55, .42, -.45, .18, .12, .4).rotation.x = .2;
    box(k2, M.cloth, .55, .5, -.45, .16, .1, .34).rotation.x = .2;
    // Level 3: a taller flue crowned with moonglass panes and a rack of finished glass.
    cyl(k3, kilnClay, 0, 1.75, 0, .14, .6);
    for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; box(k3, glassMaterial, Math.cos(a) * .2, 2.12, Math.sin(a) * .2, .12, .26, .03).rotation.y = -a; }
    cyl(k3, M.brass, 0, 2.27, 0, .25, .04);
    for (let i = 0; i < 4; i++) box(k3, glassMaterial, .5 + i * .07, .45 + (i % 2) * .05, .55, .04, .34 + (i % 2) * .08, .28);
    box(k3, M.darkWood, .6, .25, .55, .42, .06, .34);
    const kilnLight = new THREE.PointLight(0xff9a50, 0, 3.2, 2); kilnLight.position.set(0, .5, -.75); kiln.add(kilnLight);
    // Smoke from the flue: a small fixed pool of soft points.
    const smokeCount = 18, smokeG = new THREE.BufferGeometry(), smokeP = new Float32Array(smokeCount * 3);
    smokeG.setAttribute('position', new THREE.BufferAttribute(smokeP, 3));
    const smoke = new THREE.Points(smokeG, new THREE.PointsMaterial({ color: 0xe9e3d6, size: .22, transparent: true, opacity: .35, depthWrite: false }));
    smoke.name = 'Kiln smoke'; kiln.add(smoke);

    const lens = new THREE.Group(); lens.name = 'Wayfinder Lens'; lens.position.copy(BEACON); root.add(lens);
    const stages = [new THREE.Group(), new THREE.Group(), new THREE.Group()]; stages.forEach(s => lens.add(s));
    const [frame, disc, beamStage] = stages;
    // Stage 1: two brass uprights carrying a ring that faces the sea (-z).
    const pivot = new THREE.Group(); pivot.position.set(0, 1.92, 0); frame.add(pivot);
    for (const x of [-.78, .78]) { beam(frame, M.brass, v(x * .55, .25, 0), v(x, 1.92, 0), .035); sphere(frame, M.brass, x, 1.92, 0, .07, .07, .07); }
    const ring = mesh(pivot, new THREE.TorusGeometry(.72, .055, 8, 40), M.brass);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; box(pivot, M.brass, Math.cos(a) * .72, Math.sin(a) * .72, 0, .09, .09, .12).rotation.z = a; }
    // Stage 2: the moonglass lens set in the ring.
    const glass = mesh(disc, new THREE.CylinderGeometry(.66, .66, .07, 40), glassMaterial); glass.rotation.x = Math.PI / 2;
    disc.position.copy(pivot.position);
    // Stage 3: a warm beam out to sea that slowly sweeps, and a glowing collar.
    // The beam fades along its length (uv.y is 1 at the apex) and toward its silhouette, so it never ends in a hard disc.
    const beamMaterial = new THREE.ShaderMaterial({
        uniforms: { uOpacity: { value: .22 }, uColor: { value: new THREE.Color(0xffefc2) } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
        vertexShader: `varying vec2 vUv; varying float vFacing; void main(){ vUv=uv; vec4 mv=modelViewMatrix*vec4(position,1.); vec3 n=normalize(normalMatrix*normal); vFacing=abs(dot(n,normalize(-mv.xyz))); gl_Position=projectionMatrix*mv; }`,
        fragmentShader: `uniform float uOpacity; uniform vec3 uColor; varying vec2 vUv; varying float vFacing; void main(){ float along=pow(clamp(vUv.y,0.,1.),1.6); gl_FragColor=vec4(uColor, uOpacity*along*smoothstep(.05,.6,vFacing)); }`,
    });
    const sweep = new THREE.Group(); sweep.position.copy(pivot.position); beamStage.add(sweep);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(3.2, 60, 24, 1, true), beamMaterial); cone.rotation.x = Math.PI / 2; cone.position.z = -30; sweep.add(cone);
    const coreMaterial = beamMaterial.clone(); coreMaterial.uniforms.uOpacity.value = .35; const core = new THREE.Mesh(new THREE.ConeGeometry(.9, 60, 16, 1, true), coreMaterial); core.rotation.x = Math.PI / 2; core.position.z = -30; sweep.add(core);
    const collarMaterial = new THREE.MeshStandardMaterial({ color: 0xffd9a0, emissive: 0xffb45c, emissiveIntensity: 1.3, roughness: .5 });
    const collar = mesh(beamStage, new THREE.TorusGeometry(.66, .04, 8, 40), collarMaterial); collar.position.copy(pivot.position);
    const lensLight = new THREE.PointLight(0xffe2a0, 0, 6, 2); lensLight.position.copy(pivot.position); beamStage.add(lensLight);
    [ring, glass, cone, core].forEach(o => { o.castShadow = false; });
    cone.castShadow = core.castShadow = false; cone.receiveShadow = core.receiveShadow = false;

    let kilnLevel = 0, lensStage = 0, smokeAge = new Float32Array(smokeCount).map((_, i) => i / smokeCount);
    function sync(s: GameState) {
        kilnLevel = s.kilnLevel; lensStage = s.lensStage;
        kiln.visible = kilnLevel > 0; levels.forEach((l, i) => l.visible = kilnLevel > i);
        lens.visible = lensStage > 0; stages.forEach((g, i) => g.visible = lensStage > i);
    }
    function update(t: number, active: boolean, reduced: boolean, night: number) {
        const flicker = reduced ? 1 : .85 + .15 * Math.sin(t * 7.3) * Math.sin(t * 2.1 + 1);
        ember.emissiveIntensity = (active ? 1.4 : .5) * flicker;
        kilnLight.intensity = kilnLevel ? (active ? .9 + night * 1.6 : .2) * flicker : 0;
        glassMaterial.emissiveIntensity = .35 + night * .45 + (lensStage === 3 ? .4 : 0);
        smoke.visible = kilnLevel > 0 && active && !reduced;
        if (smoke.visible) {
            const top = kilnLevel === 3 ? 2.35 : 1.6, p = smokeG.attributes.position as THREE.BufferAttribute;
            for (let i = 0; i < smokeCount; i++) {
                const age = (smokeAge[i] + t * .12) % 1;
                p.setXYZ(i, Math.sin(i * 2.3 + age * 3) * .12 * age + age * .5, top + age * 1.8, Math.cos(i * 1.7) * .1 * age);
            }
            p.needsUpdate = true;
        }
        if (lensStage === 3) {
            sweep.rotation.y = reduced ? 0 : Math.sin(t * .23) * .38;
            beamMaterial.uniforms.uOpacity.value = .16 + night * .18; coreMaterial.uniforms.uOpacity.value = .3 + night * .2;
            lensLight.intensity = 1.2 + night * 2; collarMaterial.emissiveIntensity = 1.1 + night * .6;
        }
        pivot.rotation.y = lensStage >= 3 && !reduced ? sweep.rotation.y : 0;
        disc.rotation.y = pivot.rotation.y;
    }
    return { kiln, lens, sync, update, beam: cone };
}
