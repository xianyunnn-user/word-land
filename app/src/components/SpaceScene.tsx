import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface StarLayer {
  points: THREE.Points;
  speed: number;
}

export default function SpaceScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const frameRef = useRef<number>(0);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Scene setup
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x0A0E27, 1);
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // Star layers with different depths
    const starLayers: StarLayer[] = [];
    const layerConfigs = [
      { count: 3000, speed: 0.0003, size: 1.0, opacity: 0.8, z: -2 },
      { count: 3000, speed: 0.0002, size: 0.7, opacity: 0.6, z: -5 },
      { count: 2000, speed: 0.0001, size: 0.4, opacity: 0.4, z: -10 },
    ];

    layerConfigs.forEach((config) => {
      const geometry = new THREE.BufferGeometry();
      const positions = new Float32Array(config.count * 3);
      const colors = new Float32Array(config.count * 3);
      const sizes = new Float32Array(config.count);

      for (let i = 0; i < config.count; i++) {
        const i3 = i * 3;
        positions[i3] = (Math.random() - 0.5) * 50;
        positions[i3 + 1] = (Math.random() - 0.5) * 50;
        positions[i3 + 2] = config.z + (Math.random() - 0.5) * 5;

        // Blue-purple tinted stars
        const colorChoice = Math.random();
        if (colorChoice < 0.4) {
          colors[i3] = 0.6 + Math.random() * 0.4;
          colors[i3 + 1] = 0.7 + Math.random() * 0.3;
          colors[i3 + 2] = 1.0;
        } else if (colorChoice < 0.7) {
          colors[i3] = 0.8 + Math.random() * 0.2;
          colors[i3 + 1] = 0.9;
          colors[i3 + 2] = 1.0;
        } else {
          colors[i3] = 1.0;
          colors[i3 + 1] = 1.0;
          colors[i3 + 2] = 1.0;
        }

        sizes[i] = config.size * (0.5 + Math.random() * 1.0);
      }

      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

      const material = new THREE.PointsMaterial({
        size: config.size * 0.02,
        vertexColors: true,
        transparent: true,
        opacity: config.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        sizeAttenuation: true,
      });

      const points = new THREE.Points(geometry, material);
      scene.add(points);
      starLayers.push({ points, speed: config.speed });
    });

    // Nebula - using simple colored planes with transparency
    const nebulaGroup = new THREE.Group();
    const nebulaColors = [
      { color: 0x2A3070, opacity: 0.08, x: -8, y: 3, z: -15, scale: 12 },
      { color: 0x1A2060, opacity: 0.06, x: 6, y: -4, z: -12, scale: 10 },
      { color: 0x3A2070, opacity: 0.05, x: -3, y: -6, z: -18, scale: 14 },
      { color: 0x1A3060, opacity: 0.07, x: 8, y: 5, z: -20, scale: 11 },
    ];

    nebulaColors.forEach((n) => {
      const geometry = new THREE.PlaneGeometry(n.scale, n.scale);
      const material = new THREE.MeshBasicMaterial({
        color: n.color,
        transparent: true,
        opacity: n.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(n.x, n.y, n.z);
      mesh.rotation.z = Math.random() * Math.PI;
      nebulaGroup.add(mesh);
    });
    scene.add(nebulaGroup);

    // Mouse interaction
    const mouseRef = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      mouseRef.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('mousemove', handleMouseMove);

    // Touch interaction
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches.length > 0) {
        mouseRef.targetX = (e.touches[0].clientX / window.innerWidth - 0.5) * 2;
        mouseRef.targetY = (e.touches[0].clientY / window.innerHeight - 0.5) * 2;
      }
    };
    window.addEventListener('touchmove', handleTouchMove);

    // Click ripple effect
    const clickRipples: { mesh: THREE.Mesh; age: number; maxAge: number }[] = [];
    const handleClick = (e: MouseEvent) => {
      const x = (e.clientX / window.innerWidth - 0.5) * 20;
      const y = -(e.clientY / window.innerHeight - 0.5) * 20;

      const geometry = new THREE.RingGeometry(0.1, 0.15, 32);
      const material = new THREE.MeshBasicMaterial({
        color: 0x4ECDC4,
        transparent: true,
        opacity: 0.6,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(x, y, -3);
      scene.add(mesh);
      clickRipples.push({ mesh, age: 0, maxAge: 60 });
    };
    window.addEventListener('click', handleClick);

    // Animation loop
    let time = 0;
    const animate = () => {
      frameRef.current = requestAnimationFrame(animate);
      time += 0.01;

      // Rotate star layers slowly
      starLayers.forEach((layer) => {
        layer.points.rotation.y += layer.speed;
        layer.points.rotation.x += layer.speed * 0.3;
      });

      // Nebula slow rotation
      nebulaGroup.rotation.z += 0.0002;

      // Mouse parallax with lerp
      mouseRef.x += (mouseRef.targetX - mouseRef.x) * 0.03;
      mouseRef.y += (mouseRef.targetY - mouseRef.y) * 0.03;

      camera.position.x = mouseRef.x * 0.3;
      camera.position.y = -mouseRef.y * 0.3;
      camera.lookAt(0, 0, -5);

      // Update click ripples
      for (let i = clickRipples.length - 1; i >= 0; i--) {
        const ripple = clickRipples[i];
        ripple.age++;
        const progress = ripple.age / ripple.maxAge;
        const scale = 1 + progress * 8;
        ripple.mesh.scale.set(scale, scale, 1);
        (ripple.mesh.material as THREE.MeshBasicMaterial).opacity = 0.6 * (1 - progress);

        if (ripple.age >= ripple.maxAge) {
          scene.remove(ripple.mesh);
          (ripple.mesh.geometry as THREE.BufferGeometry).dispose();
          (ripple.mesh.material as THREE.MeshBasicMaterial).dispose();
          clickRipples.splice(i, 1);
        }
      }

      // Twinkle effect by updating star sizes
      starLayers.forEach((layer) => {
        const positions = layer.points.geometry.attributes.position.array as Float32Array;
        for (let i = 0; i < positions.length; i += 9) {
          const idx = i / 3;
          const twinkle = Math.sin(time * 2 + idx * 0.1) * 0.3 + 0.7;
          const sizes = layer.points.geometry.attributes.size?.array as Float32Array;
          if (sizes && sizes[idx] !== undefined) {
            sizes[idx] = twinkle * layerConfigs[starLayers.indexOf(layer)].size;
          }
        }
        if (layer.points.geometry.attributes.size) {
          layer.points.geometry.attributes.size.needsUpdate = true;
        }
      });

      renderer.render(scene, camera);
    };

    animate();

    // Resize handler
    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup
    return () => {
      cancelAnimationFrame(frameRef.current);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('click', handleClick);
      window.removeEventListener('resize', handleResize);

      starLayers.forEach((layer) => {
        layer.points.geometry.dispose();
        (layer.points.material as THREE.PointsMaterial).dispose();
      });

      nebulaGroup.children.forEach((child) => {
        const mesh = child as THREE.Mesh;
        mesh.geometry.dispose();
        (mesh.material as THREE.MeshBasicMaterial).dispose();
      });

      clickRipples.forEach((r) => {
        r.mesh.geometry.dispose();
        (r.mesh.material as THREE.MeshBasicMaterial).dispose();
      });

      renderer.dispose();
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={containerRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
