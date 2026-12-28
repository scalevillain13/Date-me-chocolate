import {
  BufferGeometry, CanvasTexture, DataTexture, EquirectangularReflectionMapping,
  Float32BufferAttribute, FloatType, MeshPhysicalMaterial, RGBAFormat,
} from "three";

// Broad studio reflectors give the curved shoulders long, continuous highlights.
export function studio() {
  const width = 256, height = width / 2;
  const pixels = new Float32Array(width * height * 4);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const u = x / width, v = y / height;
      const strip = (cx: number, cy: number, w: number, h: number) =>
        Math.exp(-(((u-cx)/w)**8 + ((v-cy)/h)**8));
      const key = 9*strip(.64,.69,.085,.036) + 4*strip(.84,.5,.014,.24);
      const rim = 6*strip(.24,.56,.11,.08);
      pixels.set([key+rim, .89*key+.34*rim, .77*key+.19*rim, 1], 4*(y*width+x));
    }
  }
  const map = new DataTexture(pixels, width, height, RGBAFormat, FloatType);
  map.mapping = EquirectangularReflectionMapping;
  map.needsUpdate = true;
  return map;
}

// Cross section of the mould, from the scoring groove to the inset tablet face.
const profile = [
  [.495,-.19,.018,.38], [.495,-.09,.018,.46], [.49,-.07,.018,.55],
  [.476,-.058,.02,.72], [.46,-.042,.022,.84], [.436,.126,.032,.93],
  [.43,.153,.036,1], [.414,.174,.039,1], [.394,.183,.042,1],
  [.37,.183,.04,1], [.355,.178,.038,.96], [.327,.153,.035,.78],
  [.316,.15,.035,.9], [.28,.154,.032,1], [.18,.158,.028,1],
];

export function mould() {
  const vertices: number[] = [], indices: number[] = [], colors: number[] = [], uv: number[] = [];
  const count = 24;
  profile.forEach(([half,z,radius,shade], row) => {
    for (let i=0; i<count; i++) {
      const corner = Math.floor(i/6);
      const a = (corner + i%6/5)*Math.PI/2;
      const x = (corner===0 || corner===3 ? 1 : -1)*(half-radius) + radius*Math.cos(a);
      const y = (corner<2 ? 1 : -1)*(half-radius) + radius*Math.sin(a);
      vertices.push(x,y,z);
      uv.push(.5+x, .5+y);
      colors.push(shade,shade,shade);
      const j = row*count+i, k = row*count+(i+1)%count;
      if (row) indices.push(j-count,k-count,j, j,k-count,k);
    }
  });
  const center = vertices.length/3;
  vertices.push(0,0,.16);
  uv.push(.5,.5);
  colors.push(1,1,1);
  for (let i=0;i<count;i++) {
    const j = center-count+i, k = center-count+(i+1)%count;
    indices.push(j,k,center);
    if (i>0 && i<count-1) indices.push(0,i+1,i);
  }
  const shape = new BufferGeometry();
  shape.setAttribute("position",new Float32BufferAttribute(vertices,3));
  shape.setAttribute("uv",new Float32BufferAttribute(uv,2));
  shape.setAttribute("color",new Float32BufferAttribute(colors,3));
  shape.setIndex(indices);
  shape.computeVertexNormals();
  return shape;
}

export function couverture() {
  const stamp = document.createElement("canvas");
  stamp.width = stamp.height = 512;
  const ctx = stamp.getContext("2d")!;
  const grain = ctx.createImageData(512,512);
  for(let i=0;i<grain.data.length;i+=4) {
    const l = Math.random()<.002 ? 162 : 224+Math.random()*20;
    grain.data.set([l,l,l,255],i);
  }
  ctx.putImageData(grain,0,0);
  ctx.font = 'italic 184px "Times New Roman",serif';
  ctx.textAlign = "center";
  ctx.fillStyle = "#909090";
  ctx.shadowBlur = 5;
  ctx.shadowColor = "#555";
  ctx.fillText("D",220,285);
  ctx.fillText("M",290,340);
  const relief = new CanvasTexture(stamp);
  relief.anisotropy = 4;
  return new MeshPhysicalMaterial({
    color: 0x41190e, vertexColors: true, roughness: .34, envMapIntensity: .46,
    map: relief, bumpMap: relief, bumpScale: .38, clearcoat: .09, clearcoatRoughness: .27,
  });
}
