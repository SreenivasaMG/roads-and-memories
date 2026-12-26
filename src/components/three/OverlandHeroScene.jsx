import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { useApp } from '../../context/AppContext.jsx';
import { usePrefersReducedMotion } from '../../hooks/useEditorialReveal.js';
import { computeBeatValues } from '../../utils/heroBeats.js';
import { DioramaPhotoFallback } from './DioramaPhotoFallback.jsx';
import {
  THEME_PALETTES,
  addPaperTree,
  buildBangalorePalaceSilhouette,
  buildLondonArrivalComplex,
  buildRibbonRoad,
  buildTiguanVehicle,
  createPaperGrainTexture,
  createResourceRegistry,
  createTreeKit,
  makePaperMat,
} from './sharedPaperCraft.js';

/**
 * Dedicated full-viewport 3D stage diorama for the 3-beat Homepage Hero journey.
 * Uses frame-rate-independent exponential smoothing: 1 - Math.exp(-10 * dt).
 * Pauses requestAnimationFrame automatically via IntersectionObserver when offscreen.
 */
export function OverlandHeroScene({ scrollProgressRef, onReady }) {
  const { theme, ui } = useApp();
  const reducedMotion = usePrefersReducedMotion();
  const mountRef = useRef(null);
  const themeRef = useRef(theme);
  const onReadyRef = useRef(onReady);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    themeRef.current = theme;
  }, [theme]);

  useEffect(() => {
    onReadyRef.current = onReady;
  }, [onReady]);

  useEffect(() => {
    if (reducedMotion || webglFailed) return undefined;
    const container = mountRef.current;
    if (!container) return undefined;

    const reg = createResourceRegistry();
    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      reg.dispose();
      setWebglFailed(true);
      onReadyRef.current?.();
      return undefined;
    }

    const isNarrowInit = width < 900;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isNarrowInit ? 1.5 : 1.75));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.NoToneMapping;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const initPal = THEME_PALETTES[themeRef.current === 'dark' ? 'dark' : 'light'];
    const currentBg = initPal.bg.clone();
    scene.background = currentBg;
    const fog = new THREE.Fog(currentBg.clone(), 24, 54);
    scene.fog = fog;

    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 115);
    const grainTex = createPaperGrainTexture(reg);

    // Sunlit Linen / Clocktower Dusk lighting rig
    const hemiLight = new THREE.HemisphereLight(
      initPal.hemiSky.clone(),
      initPal.hemiGround.clone(),
      initPal.hemiIntensity
    );
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(initPal.keyColor.clone(), initPal.keyIntensity);
    keyLight.position.set(-7.5, 13.5, 9.8);
    keyLight.castShadow = true;
    const shadowSize = isNarrowInit ? 512 : 1024;
    keyLight.shadow.mapSize.set(shadowSize, shadowSize);
    keyLight.shadow.camera.near = 2;
    keyLight.shadow.camera.far = 34;
    keyLight.shadow.camera.left = -9.5;
    keyLight.shadow.camera.right = 10.0;
    keyLight.shadow.camera.top = 9.5;
    keyLight.shadow.camera.bottom = -4.5;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(initPal.rimColor.clone(), initPal.rimIntensity);
    rimLight.position.set(10, 6.5, -7);
    scene.add(rimLight);

    // Seamless wide ground plane melting into #FAF5EA / #121A17 fog
    const groundMat = makePaperMat(reg, initPal.ground.clone(), { roughness: 0.96, map: grainTex });
    const ground = new THREE.Mesh(reg.geo(new THREE.CircleGeometry(64, 64)), groundMat);
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Layered sunlit Sage & Sand hills placed strictly behind the road corridor
    const hillSageAMat = makePaperMat(reg, initPal.hillSageA.clone(), { roughness: 0.94, map: grainTex });
    const hillSageBMat = makePaperMat(reg, initPal.hillSageB.clone(), { roughness: 0.94, map: grainTex });
    const hillSandAMat = makePaperMat(reg, initPal.hillSandA.clone(), { roughness: 0.94, map: grainTex });
    const hillSandBMat = makePaperMat(reg, initPal.hillSandB.clone(), { roughness: 0.95, map: grainTex });

    const hillGeo = reg.geo(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2));
    [
      { pos: [-7.2, -3.2], scale: [4.8, 1.5, 2.2], mat: hillSageBMat },
      { pos: [-3.2, -4.4], scale: [5.4, 2.0, 2.5], mat: hillSandBMat },
      { pos: [1.0, -4.0], scale: [4.6, 1.6, 2.2], mat: hillSageAMat },
      { pos: [-5.6, -2.0], scale: [3.2, 0.72, 1.4], mat: hillSandAMat },
      { pos: [-0.8, -2.1], scale: [3.4, 0.65, 1.4], mat: hillSageBMat },
    ].forEach(({ pos, scale, mat }) => {
      const m = new THREE.Mesh(hillGeo, mat);
      m.position.set(pos[0], 0, pos[1]);
      m.scale.set(scale[0], scale[1], scale[2]);
      m.receiveShadow = true;
      m.castShadow = true;
      scene.add(m);
    });

    // Origin: Bangalore Palace on western terrace
    const palace = buildBangalorePalaceSilhouette(reg);
    palace.group.position.set(-5.8, 0.36, -2.25);
    palace.group.rotation.y = 0.25;
    palace.group.scale.setScalar(0.88);
    scene.add(palace.group);

    // Destination: London Complex offset at world (4.0, 0, 0)
    // Big Ben west masonry plinth sits at world x = 4.0 + 1.88 = 5.88
    const london = buildLondonArrivalComplex(reg, grainTex);
    london.group.position.set(4.0, 0, 0);
    scene.add(london.group);

    // Winding parchment ribbon highway meeting the west bridge approach ramp
    const approachCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-8.4, 0.22, -0.15),
      new THREE.Vector3(-6.1, 0.22, 0.95),
      new THREE.Vector3(-3.8, 0.22, 1.32),
      new THREE.Vector3(-1.95, 0.22, 0.42),
      new THREE.Vector3(-1.12, 0.23, 0.22),
    ]);
    const approachRibbon = buildRibbonRoad(reg, approachCurve, {
      segments: 84,
      halfWidth: 0.42,
      thickness: 0.05,
      repeatY: 9,
    });
    scene.add(approachRibbon);

    // Continuous SUV driving curve: starts near Bangalore Palace -> winds over hills -> crosses Westminster Bridge ->
    // parks touching Big Ben's base plinth at carT = 1.0 (world x = 5.04 + 0.845 = 5.885 vs 5.88!)
    const driveCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-6.35, 0.23, 0.88),
      new THREE.Vector3(-4.1, 0.23, 1.30),
      new THREE.Vector3(-2.1, 0.23, 0.48),
      new THREE.Vector3(-1.15, 0.25, 0.22),
      new THREE.Vector3(0.85, 0.568, 0.22),
      new THREE.Vector3(3.15, 0.568, 0.22),
      new THREE.Vector3(4.35, 0.568, 0.22),
      new THREE.Vector3(5.04, 0.568, 0.22),
    ]);
    const driveLength = driveCurve.getLength();

    const treeKit = createTreeKit(reg);
    const treeDark = makePaperMat(reg, 0x3b5944, { roughness: 0.93 });
    const treeSage = makePaperMat(reg, 0x6b8e71, { roughness: 0.92 });
    [
      [-4.1, 0.02, -0.75, 0.85, treeDark],
      [-3.3, 0.02, -1.65, 1.02, treeSage],
      [-2.0, 0.02, -1.05, 0.78, treeDark],
      [-0.6, 0.02, -1.55, 0.95, treeSage],
      [-7.1, 0.02, -0.95, 0.82, treeDark],
    ].forEach(([x, y, z, s, mat]) => addPaperTree(reg, scene, x, y, z, s, mat, treeKit));

    // White VW Tiguan SUV (scale 0.88 -> half-length = 0.845)
    const suv = buildTiguanVehicle(reg);
    const SUV_SCALE = 0.88;
    suv.group.scale.setScalar(SUV_SCALE);
    scene.add(suv.group);

    let smoothP = Math.max(0, Math.min(1, scrollProgressRef?.current ?? 0));
    let lastCarT = computeBeatValues(smoothP).carT;
    let themeBlend = themeRef.current === 'dark' ? 1 : 0;
    let isVisible = true;
    let rafId = null;
    let lastNow = performance.now();

    const placeSuv = (carT) => {
      const t = Math.max(0, Math.min(1, carT));
      const p = driveCurve.getPointAt(t);
      const tan = driveCurve.getTangentAt(t).normalize();

      suv.group.position.set(p.x, p.y, p.z);
      suv.group.rotation.y = Math.atan2(-tan.z, tan.x);
      suv.group.rotation.z = Math.asin(Math.max(-0.22, Math.min(0.22, tan.y)));

      const dDist = (t - lastCarT) * driveLength;
      const dAngle = -dDist / (suv.wheelRadius * SUV_SCALE);
      suv.wheelGroups.forEach((wg) => {
        wg.rotation.z += dAngle;
      });
      lastCarT = t;
    };

    const applyLightingAndBloom = (b, arrivalBloom) => {
      const L = THEME_PALETTES.light;
      const D = THEME_PALETTES.dark;

      currentBg.copy(L.bg).lerp(D.bg, b);
      fog.color.copy(currentBg);
      groundMat.color.copy(L.ground).lerp(D.ground, b);
      hillSageAMat.color.copy(L.hillSageA).lerp(D.hillSageA, b);
      hillSageBMat.color.copy(L.hillSageB).lerp(D.hillSageB, b);
      hillSandAMat.color.copy(L.hillSandA).lerp(D.hillSandA, b);
      hillSandBMat.color.copy(L.hillSandB).lerp(D.hillSandB, b);

      hemiLight.color.copy(L.hemiSky).lerp(D.hemiSky, b);
      hemiLight.groundColor.copy(L.hemiGround).lerp(D.hemiGround, b);
      hemiLight.intensity = THREE.MathUtils.lerp(L.hemiIntensity, D.hemiIntensity, b);

      keyLight.color.copy(L.keyColor).lerp(D.keyColor, b);
      keyLight.intensity = THREE.MathUtils.lerp(L.keyIntensity, D.keyIntensity, b);

      rimLight.color.copy(L.rimColor).lerp(D.rimColor, b);
      rimLight.intensity = THREE.MathUtils.lerp(L.rimIntensity, D.rimIntensity, b);

      palace.winMat.emissiveIntensity = THREE.MathUtils.lerp(L.windowEmissive, D.windowEmissive, b);
      london.windowMat.emissiveIntensity = THREE.MathUtils.lerp(L.windowEmissive, D.windowEmissive, b);
      london.lanternMat.emissiveIntensity =
        THREE.MathUtils.lerp(L.lanternEmissive, D.lanternEmissive, b) + arrivalBloom * 0.45;

      const clockColor = L.clockEmissiveColor.clone().lerp(D.clockEmissiveColor, b);
      london.clockFaceMat.emissive.copy(clockColor);
      london.clockFaceMat.emissiveIntensity =
        THREE.MathUtils.lerp(L.clockBaseEmissive, D.clockBaseEmissive, b) + arrivalBloom * 0.85;

      london.beaconMat.emissiveIntensity =
        THREE.MathUtils.lerp(L.beaconBaseEmissive, D.beaconBaseEmissive, b) + arrivalBloom * 1.6;

      london.beaconHaloMat.opacity = Math.min(0.95, b * 0.35 + arrivalBloom * 0.65);
      london.clockHaloMat.opacity = Math.min(0.84, b * 0.28 + arrivalBloom * 0.48);
      london.clockGlowLight.intensity = b * 2.8 + arrivalBloom * 4.6;

      london.bridgeLights.forEach((pl) => {
        pl.intensity = THREE.MathUtils.lerp(0, 2.2, b);
      });

      suv.headlightMat.emissiveIntensity =
        THREE.MathUtils.lerp(L.headlightEmissive, D.headlightEmissive, b) + arrivalBloom * 0.22;
      suv.beamMat.opacity = THREE.MathUtils.lerp(L.beamOpacity, D.beamOpacity, b);
      suv.headSpot.intensity = THREE.MathUtils.lerp(L.spotIntensity, D.spotIntensity, b);
    };

    // Unobstructed 3-beat camera spline:
    // - Beat 1 (0.00 -> 0.22): wider opening frame (shows headline space above road, Palace, SUV, distant Big Ben)
    // - Beat 2 (0.22 -> 0.88): centered panoramic tracking view following the SUV along the winding road & bridge
    // - Beat 3 (0.88 -> 1.00): intimate settled arrival framing BOTH the parked SUV touching Big Ben AND full glowing spire!
    const getCamCurves = (isNarrow) => {
      if (isNarrow) {
        return {
          cam: new THREE.CatmullRomCurve3([
            new THREE.Vector3(-4.2, 5.2, 24.5), // p=0: wide opening above road & SUV
            new THREE.Vector3(-1.8, 4.3, 21.0), // p=0.22: tracking road angle
            new THREE.Vector3(2.2, 4.0, 20.5),  // p=0.60: crossing Westminster Bridge
            new THREE.Vector3(5.1, 4.1, 22.8),  // p=1.00: parked SUV + full Big Ben spire framed cleanly on 360px
          ]),
          target: new THREE.CatmullRomCurve3([
            new THREE.Vector3(-3.8, 4.1, 0.2),
            new THREE.Vector3(-1.6, 2.3, 0.2),
            new THREE.Vector3(2.4, 2.6, 0.2),
            new THREE.Vector3(5.55, 3.6, 0.2),
          ]),
        };
      }
      return {
        cam: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.2, 5.3, 26.4), // p=0: wide sunlit opening frame leaving upper space clean for Hero headline
          new THREE.Vector3(-0.6, 4.7, 25.2), // p=0.33: sweeps gracefully into tracking road angle with full spire headroom
          new THREE.Vector3(2.4, 4.6, 24.4),  // p=0.67: follows SUV across Westminster Bridge with Big Ben clear of header
          new THREE.Vector3(4.7, 4.4, 23.2),  // p=1.00: warm intimate centered arrival showing SUV kissing Big Ben & full spire
        ]),
        target: new THREE.CatmullRomCurve3([
          new THREE.Vector3(-0.1, 3.85, 0.0),
          new THREE.Vector3(-0.4, 3.55, 0.2),
          new THREE.Vector3(2.6, 3.65, 0.2),
          new THREE.Vector3(5.35, 3.85, 0.2),
        ]),
      };
    };

    let activeCurves = getCamCurves(width < 900);

    const initBeats = computeBeatValues(smoothP);
    placeSuv(initBeats.carT);
    applyLightingAndBloom(themeBlend, initBeats.arrivalBloom);

    const tick = (now) => {
      if (!isVisible || document.hidden) {
        rafId = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) * 0.001));
      lastNow = now;
      // Frame-rate-independent exponential smoothing (responsive, zero sluggish lag)
      const alpha = 1 - Math.exp(-10 * dt);

      const targetBlend = themeRef.current === 'dark' ? 1 : 0;
      if (Math.abs(targetBlend - themeBlend) > 0.002) {
        themeBlend += (targetBlend - themeBlend) * alpha;
      } else {
        themeBlend = targetBlend;
      }

      const targetP = Math.max(0, Math.min(1, scrollProgressRef?.current ?? 0));
      smoothP += (targetP - smoothP) * alpha;
      if (Math.abs(targetP - smoothP) < 0.0005) smoothP = targetP;

      const { carT, arrivalBloom } = computeBeatValues(smoothP);
      placeSuv(carT);
      applyLightingAndBloom(themeBlend, arrivalBloom);

      // Gentle camera curve progress
      const baseCam = activeCurves.cam.getPoint(smoothP);
      const baseLook = activeCurves.target.getPoint(smoothP);
      camera.position.copy(baseCam);
      camera.lookAt(baseLook);

      renderer.render(scene, camera);
      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (rafId === null && isVisible && !document.hidden) {
        lastNow = performance.now();
        rafId = requestAnimationFrame(tick);
      }
    };

    const stopLoop = () => {
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    };

    const onResize = () => {
      const w = Math.max(container.clientWidth, 1);
      const h = Math.max(container.clientHeight, 1);
      const narrow = w < 900;
      activeCurves = getCamCurves(narrow);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, narrow ? 1.5 : 1.75));
      renderer.setSize(w, h);
    };

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else startLoop();
    };

    const io = new IntersectionObserver(
      (entries) => {
        isVisible = entries.some((entry) => entry.isIntersecting);
        if (isVisible) startLoop();
        else stopLoop();
      },
      { threshold: 0.01 }
    );
    io.observe(container);

    const ro = new ResizeObserver(onResize);
    ro.observe(container);

    document.addEventListener('visibilitychange', onVisibility);

    camera.position.copy(activeCurves.cam.getPoint(smoothP));
    camera.lookAt(activeCurves.target.getPoint(smoothP));
    renderer.render(scene, camera);
    onReadyRef.current?.();
    startLoop();

    return () => {
      stopLoop();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      reg.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [reducedMotion, webglFailed, scrollProgressRef]);

  if (reducedMotion || webglFailed) {
    return (
      <div className="hero-stage__canvas">
        <DioramaPhotoFallback
          theme={theme}
          imagePath="images/road-to-london-cover.jpg"
          label={ui.hero.dioramaLabel}
          caption="Driving the Dream... Road to London · 75 Days · 19,354 km · 20 Countries"
          variant="hero"
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="hero-stage__canvas"
      role="img"
      aria-label={ui.hero.dioramaLabel}
    />
  );
}
