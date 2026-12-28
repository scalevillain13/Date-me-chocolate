import {
  DirectionalLight, DodecahedronGeometry, Group, HemisphereLight, InstancedMesh,
  MathUtils, Mesh, Object3D, PlaneGeometry,
  MeshStandardMaterial, PerspectiveCamera, Scene, TextureLoader, WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { couverture, mould, studio } from "./mould";
import { makeWrapper } from "./wrapper";

function makeChocolate(group: Group) {
  const chocolate = couverture();
  const fracture = new MeshStandardMaterial({ color: 0x30110a, roughness: .68 });
  const base = new Mesh(new RoundedBoxGeometry(1.988, 3.99, .09, 2, .012), fracture);
  base.position.set(0, -.5, -.155);
  group.add(base);
  const tile = mould();
  const crumbs = new InstancedMesh(new DodecahedronGeometry(1), fracture, 42);
  const crumb = new Object3D();
  group.add(crumbs);
  const pieces = Array.from({ length: 10 }, (_, index) => {
    const piece = new Mesh(tile, chocolate);
    piece.position.set(index % 2 - .5, 2 - Math.floor(index / 2), 0);
    group.add(piece);
    return piece;
  });

  // Pair the snapped edges across the scoring line. The jagged seam is exposed
  // as the top two pieces lift away from the bar.
  const edges: Mesh[] = [];
  const inside = new MeshStandardMaterial({ color: 0x592512, roughness: .86, flatShading: true });
  for (let column=0; column<2; column++) {
    const cut = new PlaneGeometry(.984, .127, 68, 9);
    const points = cut.attributes.position;
    for (let i=0; i<points.count; i++) {
      const x = points.getX(i);
      points.setZ(i, .018 + .012*Math.sin(29*x) + .008*Math.sin(63*x) + .027*Math.random());
    }
    cut.computeVertexNormals();
    for (const sign of [-1,1]) {
      const edge = new Mesh(cut,inside);
      edge.position.set(0, sign*.49, -.127);
      edge.rotation.x = -sign*Math.PI/2;
      pieces[column + (sign===1 ? 2 : 0)].add(edge);
      edges.push(edge);
    }
  }

  return (amount: number) => {
    const lift = MathUtils.smootherstep(amount, .46, 1);
    for (const edge of edges) edge.visible = lift > .08;
    const [left, right] = pieces;
    left.position.set(-.5 - lift*.46, 2 + lift*.66, lift*.59);
    left.rotation.set(-.48*lift, -.32*lift, .29*lift);
    right.position.set(.5 + lift*.34, 2 + lift*.28, lift*.36);
    right.rotation.set(-.2*lift, .69*lift, -.39*lift);
    crumbs.visible = lift > .04;
    if (!crumbs.visible) return;
    for (let i = 0; i < crumbs.count; i++) {
      const size = .016 + .065 * Math.pow(Math.sin(i * 35), 10);
      crumb.scale.set(size, size*.64, size*.42);
      const spread = Math.sin(i*12.23);
      crumb.position.set(spread*(.83 + lift*(1.3 + .3*Math.sin(i*37))),
        1.5 + lift*(.35 + Math.sin(i*4.31)*1.12), lift*Math.cos(i*3.54));
      crumb.rotation.set(i, lift*i*.23, i+lift*3);
      crumb.updateMatrix();
      crumbs.setMatrixAt(i, crumb.matrix);
    }
    crumbs.instanceMatrix.needsUpdate = true;
  };
}

export async function createChocolate(canvas: HTMLCanvasElement) {
  const ink = await new TextureLoader().loadAsync("/photos/cherry.webp");
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new Scene();
  const environment = studio();
  scene.environment = environment;
  const camera = new PerspectiveCamera(35, 1, .1, 50);
  camera.position.z = 12;
  const bar = new Group();
  scene.add(bar, new HemisphereLight(0xffe6d9, 0xff9187, .64));
  const key = new DirectionalLight(0xffeee0, 2.15);
  key.position.set(-3, 5, 4);
  const rim = new DirectionalLight(0xff9487, 3.2);
  rim.position.set(4, 2, -2);
  const fill = new DirectionalLight(0xffb79e, .75);
  fill.position.set(2, 1, 5);
  scene.add(key, rim, fill);
  const wrap = makeWrapper(bar, ink);
  const separate = makeChocolate(bar);
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  let target = 0;
  let amount = -1;
  let pitch = 0, yaw = 0, targetPitch = 0, targetYaw = 0;
  let frame = 0, startTime = 0, previousTime = 0;
  let from = 0;

  function render(now: number) {
    frame = 0;
    const duration = Math.abs(target - from) * 1450;
    const elapsed = duration ? (now - startTime) / duration : 1;
    const blend = motion.matches ? 1 : MathUtils.smootherstep(elapsed, 0, 1);
    const progress = MathUtils.lerp(from, target, blend);
    if (progress !== amount) {
      amount = progress;
      wrap(amount);
      separate(amount);
    }
    const damp = 1 - Math.exp(-Math.min(64, now - previousTime) / 110);
    previousTime = now;
    pitch += (targetPitch - pitch)*damp;
    yaw += (targetYaw - yaw)*damp;
    const turn = Math.sin(amount * Math.PI);
    bar.rotation.set(.13 + pitch - turn*.2, -.28 + yaw + turn*.65 - amount*.09, -.21 + amount*.36);
    bar.position.set(.06*amount, -.24*amount, .68*turn);
    renderer.render(scene, camera);
    if (blend < 1 || Math.abs(targetPitch-pitch) + Math.abs(targetYaw-yaw) > .0005) requestFrame();
  }

  function requestFrame() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  const resize = new ResizeObserver(() => {
    const { clientWidth, clientHeight } = canvas;
    if (!clientHeight || !clientWidth) return;
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(clientWidth, clientHeight, false);
    requestFrame();
  });
  resize.observe(canvas);
  render(performance.now());

  return {
    toggle(open: boolean) {
      from = amount;
      target = open ? 1 : 0;
      startTime = performance.now();
      requestFrame();
    },
    tilt(x: number, y: number) {
      if (motion.matches) return;
      targetPitch = y * .2;
      targetYaw = x * .38;
      requestFrame();
    },
    dispose() {
      resize.disconnect();
      cancelAnimationFrame(frame);
      scene.traverse(object => {
        if (object instanceof InstancedMesh) object.dispose();
        if (object instanceof Mesh) {
          object.geometry.dispose();
          object.material.bumpMap?.dispose();
          object.material.dispose();
        }
      });
      environment.dispose();
      ink.dispose();
      renderer.dispose();
    },
  };
}
