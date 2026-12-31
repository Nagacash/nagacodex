import { useEffect, useMemo, useRef, type RefObject } from 'react';
import { Canvas, useFrame, useLoader } from '@react-three/fiber';
import { Box3, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial, Points, Vector3 } from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { cameraAt, type Shot } from '../../lib/meCamera';
import modelUrl from '../../assets/models/me.glb?url';

const MODEL_HEIGHT = 3.6;

interface Props {
  shot: Shot;
  accent: string;
  progress: RefObject<number>;
  still: boolean;
  onReady: () => void;
}

/** The model, unlit (lighting is painted into its textures), feet at y=0 and centred. */
function Model({ onReady }: { onReady: () => void }) {
  const gltf = useLoader(GLTFLoader, modelUrl);

  const model = useMemo(() => {
    const scene = gltf.scene.clone(true);
    scene.traverse((node) => {
      if (node instanceof Mesh) {
        const { map } = node.material as MeshStandardMaterial;
        node.material = new MeshBasicMaterial({ map });
      }
    });
    const box = new Box3().setFromObject(scene);
    const size = box.getSize(new Vector3());
    const center = box.getCenter(new Vector3());
    const scale = MODEL_HEIGHT / size.y;
    const root = new Group();
    root.add(scene);
    root.scale.setScalar(scale);
    root.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
    return root;
  }, [gltf]);

  useEffect(onReady, [onReady]);

  return <primitive object={model} />;
}

function CameraRig({ shot, progress, still }: Pick<Props, 'shot' | 'progress' | 'still'>) {
  const placed = useRef(false);
  const goal = useRef(new Vector3());

  useFrame(({ camera }, delta) => {
    const { position, target } = cameraAt(shot, progress.current ?? 0, still);
    goal.current.set(...position);
    if (placed.current) camera.position.lerp(goal.current, 1 - Math.exp(-3.5 * delta));
    else camera.position.copy(goal.current);
    placed.current = true;
    camera.lookAt(...target);
  });

  return null;
}

/** Drifting sparks around the character and a light ring at their feet. */
function Atmosphere({ accent, still }: { accent: string; still: boolean }) {
  const sparks = useRef<Points>(null);
  const positions = useMemo(() => {
    const data = new Float32Array(500 * 3);
    for (let i = 0; i < 500; i++) {
      const angle = Math.random() * Math.PI * 2;
      const radius = 0.9 + Math.random() * 2.2;
      data.set([Math.cos(angle) * radius, Math.random() * 4.4, -Math.abs(Math.sin(angle)) * radius - 0.5], i * 3);
    }
    return data;
  }, []);

  useFrame((_, delta) => {
    if (!still && sparks.current) sparks.current.position.y = (sparks.current.position.y + delta * 0.08) % 0.6;
  });

  return (
    <>
      <points ref={sparks}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        </bufferGeometry>
        <pointsMaterial color={accent} size={0.022} transparent opacity={0.85} />
      </points>
      {[1.1, 1.5].map((radius) => (
        <mesh key={radius} rotation-x={-Math.PI / 2}>
          <ringGeometry args={[radius, radius + 0.02, 96]} />
          <meshBasicMaterial color={accent} transparent opacity={0.7} />
        </mesh>
      ))}
    </>
  );
}

export default function MeCanvas({ shot, accent, progress, still, onReady }: Props) {
  return (
    <Canvas flat camera={{ fov: 30 }} dpr={[1, 1.5]}>
      <CameraRig shot={shot} progress={progress} still={still} />
      <Atmosphere accent={accent} still={still} />
      <Model onReady={onReady} />
    </Canvas>
  );
}
