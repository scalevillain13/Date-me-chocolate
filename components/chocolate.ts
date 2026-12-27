import {
  CanvasTexture, DirectionalLight, DodecahedronGeometry, Group, HemisphereLight, InstancedMesh,
  MathUtils, Mesh, Object3D,
  MeshPhysicalMaterial, PerspectiveCamera, Scene, TextureLoader, WebGLRenderer,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { makeWrapper } from "./wrapper";

function makeChocolate(group: Group) {
  const stamp = document.createElement("canvas");
  stamp.width = stamp.height = 256;
  const ctx = stamp.getContext("2d")!;
  const grain = ctx.createImageData(256, 256);
  for (let i = 0; i < grain.data.length; i += 4) {
    const level = Math.random() < .005 ? 70 : 150 + Math.random()*11;
    grain.data.set([level, level, level, 255], i);
  }
  ctx.putImageData(grain, 0, 0);
  ctx.font = 'italic 116px "Times New Roman",serif';
  ctx.textAlign = "center";
  ctx.fillStyle = "#222";
  ctx.shadowBlur = 6;
  ctx.shadowColor = "#111";
  ctx.fillText("D", 98, 147);
  ctx.fillText("M", 155, 176);
  const relief = new CanvasTexture(stamp);
  const chocolate = new MeshPhysicalMaterial({
    color: 0x45180e, roughness: .32, clearcoat: .38, clearcoatRoughness: .26,
    bumpMap: relief, bumpScale: 1.6,
  });
  const base = new Mesh(new RoundedBoxGeometry(1.995, 4, .11, 2, .025), chocolate);
  base.position.set(0, -.5, -.14);
  group.add(base);
  const tile = new RoundedBoxGeometry(.995, .995, .37, 5, .075);
  const points = tile.attributes.position;
  for (let i = 0; i < points.count; i++) {
    // Restrict the stamp to the face of the mould.
    if (tile.attributes.normal.getZ(i) < .99) tile.attributes.uv.setXY(i, .04, .04);
    const bevel = 1 - .15 * MathUtils.smoothstep(points.getZ(i), -.15, .16);
    points.setXY(i, points.getX(i)*bevel, points.getY(i)*bevel);
  }
  const crumbs = new InstancedMesh(new DodecahedronGeometry(1), chocolate, 42);
  const crumb = new Object3D();
  group.add(crumbs);
  const pieces = Array.from({ length: 10 }, (_, index) => {
    const piece = new Mesh(tile, chocolate);
    piece.position.set(index % 2 - .5, 2 - Math.floor(index / 2), 0);
    group.add(piece);
    return piece;
  });

  return (amount: number) => {
    const lift = MathUtils.smootherstep(amount, .46, 1);
    const [left, right] = pieces;
    left.position.set(-.5 - lift*.46, 2 + lift*.66, lift*.59);
    left.rotation.set(-.33*lift, -.25*lift, .34*lift);
    right.position.set(.5 + lift*.34, 2 + lift*.28, lift*.36);
    right.rotation.set(.18*lift, .38*lift, -.22*lift);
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
  const camera = new PerspectiveCamera(35, 1, .1, 50);
  camera.position.z = 12;
  const bar = new Group();
  scene.add(bar, new HemisphereLight(0xffe6d9, 0xff9187, .64));
  const key = new DirectionalLight(0xffeee0, 3.6);
  key.position.set(-3, 5, 4);
  const rim = new DirectionalLight(0xff9487, 3.2);
  rim.position.set(4, 2, -2);
  const fill = new DirectionalLight(0xffb79e, 1.8);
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
    bar.rotation.set(.13 + pitch - turn*.2, -.28 + yaw + turn*.65, -.21 + amount*.36);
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
      ink.dispose();
      renderer.dispose();
    },
  };
}
