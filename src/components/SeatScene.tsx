'use client';
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import type { MapSeat, Layout } from '../lib/seats';

export default function SeatScene({seat, layout}: {seat: MapSeat; layout: Layout}) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let renderer: THREE.WebGLRenderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); }
    catch { setFailed(true); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    element.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#171020');
    scene.fog = new THREE.Fog('#171020', 15, 45);
    const camera = new THREE.PerspectiveCamera(58, 1, .1, 80);
    const geometries: THREE.BufferGeometry[] = [];
    const materials: THREE.Material[] = [];
    const mesh = (geometry: THREE.BufferGeometry, color: string, x: number, y: number, z: number, emissive?: string) => {
      geometries.push(geometry);
      const material = new THREE.MeshStandardMaterial({ color, emissive: emissive || '#000000', roughness: .65 });
      materials.push(material);
      const object = new THREE.Mesh(geometry, material);
      object.position.set(x, y, z); scene.add(object); return object;
    };
    mesh(new THREE.BoxGeometry(50, .15, 50), '#292037', 0, -.1, 0);
    mesh(new THREE.BoxGeometry(10, .5, 3), '#794394', 0, .2, 0);
    mesh(new THREE.BoxGeometry(10.1, .07, .08), '#ffafce', 0, .46, 1.5, '#ad4e78');
    mesh(new THREE.BoxGeometry(11, 5.5, .3), '#30204e', 0, 2.6, -1.6);
    for (let i = -5; i <= 5; i++) {
      mesh(new THREE.BoxGeometry(.12, 4.5, .08), i % 2 ? '#a678ff' : '#ffadad', i * .9, 2.5, -1.4, i % 2 ? '#6530a9' : '#a34b68');
    }
    const ring = mesh(new THREE.TorusGeometry(1.25, .045, 8, 64), '#ffd29e', 0, 3.5, -1.35, '#9e5c37');
    ring.rotation.x = 0;
    const ambient = new THREE.AmbientLight('#a894ff', 1.7); scene.add(ambient);
    for (const [x, color] of [[-4, '#ff8ba7'], [4, '#a77bff']] as const) {
      const light = new THREE.SpotLight(color, 65, 25, .65, .6);
      light.position.set(x, 6, 4); light.target.position.set(x * .3, 0, 0);
      scene.add(light, light.target);
    }
    const dx = (seat.x - layout.stage.x) / 100;
    const dz = Math.max(2.5, (seat.y - layout.stage.y) / 100);
    camera.position.set(dx, seat.floor === 2 ? 4.2 : 1.65, dz);
    camera.lookAt(0, 1.8, 0);
    const resize = () => {
      const width = element.clientWidth, height = element.clientHeight;
      if (!width || !height) return;
      camera.aspect = width / height; camera.updateProjectionMatrix();
      renderer.setSize(width, height); renderer.render(scene, camera);
    };
    const observer = new ResizeObserver(resize); observer.observe(element); resize();
    return () => {
      observer.disconnect(); renderer.dispose(); renderer.domElement.remove();
      geometries.forEach(g => g.dispose()); materials.forEach(m => m.dispose());
    };
  }, [seat, layout]);
  return <div className="scene" ref={host}>{failed && <div className="scene-fallback">此裝置無法顯示 3D 視角，請使用官方座位圖確認位置。</div>}</div>;
}
