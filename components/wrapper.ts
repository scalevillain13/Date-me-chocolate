import {
  DoubleSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry, ShaderMaterial,
  SRGBColorSpace, Texture,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

// Studio strips reflected in the crumpled inner lining. The reverse of the
// printed sheet becomes visible as the paper curls past the camera.
const wrapperShader = {
  vertexShader: `
    varying vec2 paperUV;
    varying vec3 viewNormal;
    varying vec3 eye;
    void main() {
      vec4 point = modelViewMatrix * vec4(position, 1.);
      paperUV = uv;
      viewNormal = normalMatrix * normal;
      eye = -point.xyz;
      gl_Position = projectionMatrix * point;
    }`,
  fragmentShader: `
    uniform sampler2D ink;
    varying vec2 paperUV;
    varying vec3 viewNormal;
    varying vec3 eye;
    void main() {
      vec3 n = normalize(viewNormal);
      vec3 r = reflect(-normalize(eye), n);
      if (gl_FrontFacing) {
        vec3 paper = texture2D(ink, paperUV).rgb;
        float strip = pow(max(0., dot(r, normalize(vec3(-.6,.7,.8)))), 16.);
        float glint = pow(max(0., dot(r, normalize(vec3(.8,.3,.7)))), 45.);
        float metal = smoothstep(.16, .7, paper.g);
        gl_FragColor = vec4(paper * (.84 + .3*n.z + strip*.38)
          + (strip + glint) * vec3(1.,.68,.46) * (.045 + metal), 1.);
      } else {
        float key = abs(r.x + .26*r.y);
        float box = smoothstep(.32,.54,key) * (1.-smoothstep(.57,.71,key));
        float rim = 1.-smoothstep(.01,.08,abs(r.y-.48));
        vec3 body = mix(vec3(.15,.024,.025),vec3(.33,.31,.34),.5+.5*r.y);
        vec3 silver = body * (.08+.85*abs(r.z)) + vec3(.83,.78,.74) * (box + rim);
        silver *= .48 + .52*abs(n.y);
        gl_FragColor = vec4(silver,1.);
      }
      #include <colorspace_fragment>
    }`,
};

export function makeWrapper(group: Group, ink: Texture) {
  ink.colorSpace = SRGBColorSpace;
  ink.anisotropy = 4;
  const paper = new PlaneGeometry(2.12, 5.2, 72, 152);
  const position = paper.attributes.position;
  const flat = position.array.slice();
  const wrinkles = new Float32Array(position.count);

  for (let i = 0; i < position.count; i++) {
    // Map the four corners of the photographed wrapper to the flat sheet.
    const u = paper.attributes.uv.getX(i);
    const v = 1 - paper.attributes.uv.getY(i);
    const x = (517 + 374*u)*(1-v) + (254 + 405*u)*v;
    const y = (139 + 79*u)*(1-v) + (1125 + 77*u)*v;
    paper.attributes.uv.setXY(i, x / 1122, 1 - y / 1402);
    wrinkles[i] = Math.abs(Math.sin(u*19 + v*37 + 2*Math.sin(v*49-u*14))) * .021
      + Math.abs(Math.sin(u*39 - v*51 + Math.cos(u*11))) * .009;
  }
  const front = new Mesh(paper, new ShaderMaterial({
    ...wrapperShader, side: DoubleSide, uniforms: { ink: { value: ink } },
  }));
  const sleeve = new Mesh(new RoundedBoxGeometry(2.12, 5.2, .47, 3, .04),
    new MeshStandardMaterial({ color: 0x60000d, roughness: .48 }));
  group.add(front, sleeve);

  return (amount: number) => {
    const fold = 2.6 - 3.85 * amount;
    sleeve.scale.y = (fold + 2.6) / 5.2;
    sleeve.position.y = (fold - 2.6) / 2;
    for (let i = 0; i < position.count; i++) {
      const x = flat[i*3];
      const y = flat[i*3 + 1];
      const edge = Math.pow(Math.abs(x)/1.06, 8);
      const crease = fold + amount * (.19*x + .07*Math.sin(5*x) + .04*Math.sin(11*x));
      const length = Math.max(0, y - crease);
      // Bend the free end into a coil. The radius decreases with each turn
      // so successive layers stay inside the outer fold.
      const angle = length / .206;
      const radius = .218 - .006*angle + .022*Math.sin(4*x);
      const crumple = Math.min(1, length*4);
      const ripple = crumple * (wrinkles[i] + .026*Math.sin(12*x + angle*.5));
      position.setXYZ(i,
        x * (1 + crumple*.06),
        y - length + (radius + ripple)*Math.sin(angle),
        .25 + radius*(1-Math.cos(angle)) - ripple*Math.cos(angle) - edge*.011
      );
    }
    position.needsUpdate = true;
    paper.computeVertexNormals();
  };
}
