import fs from 'node:fs';
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

const files = ['E:/Projects/TypeClub/public/models/hand-left.glb', 'E:/Projects/TypeClub/public/models/hand-right.glb'];
for (const file of files) {
  const buf = fs.readFileSync(file);
  const loader = new GLTFLoader();
  const ab = buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  await new Promise((resolve, reject) => {
    loader.parse(ab, '', (gltf) => {
      const scene = gltf.scene;
      scene.updateMatrixWorld(true);
      const bones = [];
      scene.traverse((o) => { if (o.isBone) bones.push(o); });
      console.log('\n===', file, 'bones:', bones.length);
      const wp = (n) => { const b = bones.find(x => x.name === n); return b ? b.getWorldPosition(new THREE.Vector3()).toArray().map(v => +v.toFixed(4)) : null; };
      for (const b of bones) {
        console.log(b.name.padEnd(38), b.getWorldPosition(new THREE.Vector3()).toArray().map(v => v.toFixed(4)).join(', '), ' parent:', b.parent?.name || b.parent?.type);
      }
      let mesh = null;
      scene.traverse((o) => { if (o.isSkinnedMesh) mesh = o; });
      if (mesh) {
        mesh.geometry.computeBoundingBox();
        console.log('mesh bbox', mesh.geometry.boundingBox.min.toArray().map(v=>v.toFixed(3)), mesh.geometry.boundingBox.max.toArray().map(v=>v.toFixed(3)));
        console.log('mesh name', mesh.name, 'verts', mesh.geometry.attributes.position.count, 'scale', mesh.scale.toArray(), 'root scale', scene.scale.toArray());
      }
      resolve();
    }, reject);
  });
}
