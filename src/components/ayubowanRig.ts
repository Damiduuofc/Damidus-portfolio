import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

const V = T.Vector3;
const down = new V(0, -1, 0);
const material = (color: string, roughness = 0.65) =>
  new T.MeshStandardMaterial({ color, roughness });

export function createRig(portrait: T.Texture) {
  const skin = material("#dc9469");

  const shirt = material("#faf7f6");
  const trim = material("#ded8cf");
  const black = material("#110d10", 0.25);
  const silver = material("#beb9b5", 0.34);
  const sphere = new T.SphereGeometry(1, 40, 28);
  function joint(
    parent: T.Object3D,
    name: string,
    x: number,
    y: number,
    z: number,
  ) {
    const bone = new T.Bone();
    bone.name = name;
    bone.position.set(x, y, z);
    parent.add(bone);
    return bone;
  }
  function mesh(
    parent: T.Object3D,
    geometry: T.BufferGeometry,
    mat: T.Material,
    x = 0,
    y = 0,
    z = 0,
  ) {
    const part = new T.Mesh(geometry, mat);
    part.position.set(x, y, z);
    parent.add(part);
    return part;
  }
  function oval(
    parent: T.Object3D,
    mat: T.Material,
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
  ) {
    const part = mesh(parent, sphere, mat, x, y, z);
    part.scale.set(w, h, d);
    return part;
  }
  // Each cross section gives height and radius, from bottom to top.
  function profile(
    parent: T.Object3D,
    mat: T.Material,
    depth: number,
    rows: number[][],
  ) {
    const shape = new T.LatheGeometry(
      rows.map(([y, r]) => new T.Vector2(r, y)),
      64,
    );
    const part = mesh(parent, shape, mat);
    part.scale.z = depth;
    return part;
  }
  const root = new T.Group();
  const hips = joint(root, "Hips", 0, -1.42, 0);
  const spine = joint(hips, "Spine", 0, 0, 0);
  const chest = joint(spine, "Chest", 0, 1.42, 0);
  const neck = joint(chest, "Neck", 0, 1.39, 0);
  const head = joint(neck, "Head", 0, 0.912, 0);
  profile(hips, material("#ed6917"), 0.71, [
    [-1.6, 0.85],
    [-0.35, 0.81],
    [0.2, 0.76],
    [0.3, 0],
  ]);
  profile(spine, shirt, 0.68, [
    [0, 0],
    [0, 0.8],
    [0.035, 0.86],
    [0.18, 0.85],
    [0.8, 0.79],
    [1.8, 0.82],
    [2.32, 0.89],
    [2.55, 0.82],
    [2.66, 0.68],
    [2.79, 0.3],
    [2.79, 0],
  ]);
  oval(chest, material("#b6724f"), 0, 1.38, 0, 0.306, 0.48, 0.24);
  const button = material("#e3dcd4", 0.3);
  for (let i = 0; i < 5; i++)
    oval(
      chest,
      button,
      0,
      0.8 - i * 0.47,
      i === 0 ? 0.59 : 0.55,
      0.044,
      0.044,
      0.025,
    );
  // Project the original portrait onto a rounded cranium. The final rows
  // trace the jaw so the neck and collar move independently of the face.
  const positions: number[] = [],
    uvs: number[] = [],
    indices: number[] = [];
  const rows = [
    [0, 60],
    [22, 154],
    [87, 222],
    [194, 258],
    [300, 227],
    [415, 221],
    [460, 186],
    [480, 149],
    [504, 131],
    [530, 94],
    [553, 48],
    [562, 0],
  ];
  const segments = 128;
  for (let row = 0; row <= 112; row++) {
    const y = row * 5;
    const next = rows.findIndex(([height]) => height > y);
    const [a, w] = rows[next - 1],
      [b, v] = rows[next];
    const width = T.MathUtils.lerp(w, v, (y - a) / (b - a));
    for (let col = 0; col <= segments; col++) {
      const angle = (col / segments - 0.5) * Math.PI;
      const x = width * Math.sin(angle);
      const front = Math.cos(angle);
      const depth = Math.sqrt(Math.max(0, 1 - ((y - 280) / 282) ** 2));
      const nose = 34 * Math.exp(-((x / 36) ** 2 + ((y - 394) / 40) ** 2));
      const z = front * (201 * depth + nose * Math.max(0, front));
      positions.push(x * 0.00376, (314 - y) * 0.00376, z * 0.00376);
      uvs.push((444 + x) / 893, 1 - y / 1761);

      if (row && col) {
        const i = row * (segments + 1) + col;
        indices.push(
          i - segments - 2,
          i - 1,
          i,
          i - segments - 2,
          i,
          i - segments - 1,
        );
      }
    }
  }
  oval(head, material("#30242a"), 0, 0.38, -0.065, 0.724, 0.608, 0.62);
  const skull = new T.BufferGeometry();
  skull.setAttribute("position", new T.Float32BufferAttribute(positions, 3));
  skull.setAttribute("uv", new T.Float32BufferAttribute(uvs, 2));
  skull.setIndex(indices);
  skull.computeVertexNormals();
  mesh(
    head,
    skull,
    new T.MeshBasicMaterial({ map: portrait, alphaTest: 0.45 }),
  );
  for (const s of [-1, 1]) {
    const collar = mesh(
      chest,
      new RoundedBoxGeometry(0.38, 0.43, 0.09, 4, 0.04),
      shirt,
      s * 0.34,
      1.12,
      0.522,
    );
    collar.rotation.set(-0.32, s * 0.45, s * 0.53);
  }

  function makeArm(side: number) {
    const shoulder = joint(chest, "Shoulder" + side, side * 0.796, 1.038, 0);
    const elbow = joint(shoulder, "Elbow" + side, 0, -1.08, 0);
    const hand = joint(elbow, "Wrist" + side, 0, -1.04, 0);
    oval(shoulder, shirt, 0, 0, 0, 0.301, 0.298, 0.302);
    profile(shoulder, shirt, 1, [
      [-0.802, 0],
      [-0.8, 0.307],
      [-0.74, 0.303],
      [-0.27, 0.318],
      [0, 0.3],
    ]);
    profile(shoulder, trim, 1, [
      [-0.776, 0.309],
      [-0.765, 0.308],
    ]);
    profile(shoulder, skin, 1, [
      [-1.08, 0.222],
      [-0.98, 0.226],
      [-0.65, 0.242],
    ]);
    oval(elbow, skin, 0, 0, 0, 0.222, 0.236, 0.222);
    profile(elbow, skin, 1, [
      [-1.05, 0.13],
      [-0.77, 0.158],
      [-0.32, 0.217],
      [-0.18, 0.225],
      [0, 0.215],
    ]);
    if (side > 0) {
      profile(elbow, silver, 1, [
        [-0.958, 0.145],
        [-0.949, 0.175],
        [-0.76, 0.185],
        [-0.75, 0.158],
      ]);
      mesh(
        elbow,
        new RoundedBoxGeometry(0.24, 0.26, 0.094, 4, 0.044),
        silver,
        0,
        -0.854,
        0.161,
      );
      mesh(
        elbow,
        new RoundedBoxGeometry(0.208, 0.219, 0.032, 4, 0.016),
        black,
        0,
        -0.854,
        0.208,
      );
    }
    oval(hand, skin, 0, 0.031, 0, 0.13, 0.159, 0.133);
    oval(hand, skin, 0, 0.219, 0, 0.112, 0.264, 0.218);
    const fingers = [0.355, 0.393, 0.357, 0.283].map((length, i) => {
      const finger = joint(
        hand,
        "Finger" + i + "." + side,
        0,
        0.358,
        (i - 1.5) * 0.099,
      );
      const tip = joint(finger, "Tip" + i + "." + side, 0, length * 0.55, 0);
      oval(finger, skin, 0, length * 0.25, 0, 0.062, length * 0.37, 0.056);
      oval(tip, skin, 0, length * 0.205, 0, 0.055, length * 0.323, 0.052);
      return { finger, tip };
    });
    const thumb = joint(hand, "Thumb" + side, 0, 0.106, -0.119);
    oval(thumb, skin, 0, 0.161, 0, 0.077, 0.204, 0.083);
    thumb.rotation.x = -0.55;

    // Solve the two arm lengths against a wrist goal in chest space.
    // The pole keeps the elbow outside the torso throughout the lift.
    const rest = new T.Quaternion().setFromAxisAngle(
      new V(0, 0, 1),
      side * Math.PI,
    );
    const identity = new T.Quaternion();
    return (lift: number, join: number) => {
      const goal = new V(
        side * (1.12 + 0.16 * lift - 1.16 * join),
        -1.01 + 1.52 * lift - 0.09 * join,
        0.32 + 1.08 * lift - 0.45 * join,
      );
      const axis = goal.sub(shoulder.position);
      const distance = axis.length();
      axis.normalize();
      const along =
        (distance * distance + 1.08 ** 2 - 1.04 ** 2) / (2 * distance);
      const pole = new V(side * 0.77, -1, -0.52);
      pole.addScaledVector(axis, -pole.dot(axis)).normalize();
      const upper = axis
        .clone()
        .multiplyScalar(along)
        .addScaledVector(pole, Math.sqrt(Math.max(0, 1.08 ** 2 - along ** 2)));
      const lower = axis.multiplyScalar(distance).sub(upper);
      shoulder.quaternion.setFromUnitVectors(down, upper.normalize());
      const forearm = new T.Quaternion().setFromUnitVectors(
        down,
        lower.normalize(),
      );
      elbow.quaternion.copy(shoulder.quaternion).invert().multiply(forearm);
      hand.quaternion
        .copy(forearm)
        .invert()
        .multiply(
          rest
            .clone()
            .slerp(identity, lift)
            .multiply(
              new T.Quaternion().setFromAxisAngle(
                new V(0, 0, 1),
                side * 0.075 * join,
              ),
            ),
        );
      fingers.forEach(({ finger, tip }, i) => {
        finger.rotation.z = side * (-0.18 * (1 - lift) + 0.117 * join);
        finger.rotation.x = (i - 1.5) * 0.065 * (1 - join);
        tip.rotation.z = side * (-0.3 * (1 - lift) - 0.117 * join);
      });
    };
  }
  const arms = [makeArm(-1), makeArm(1)];
  const ease = (t: number, start: number, end: number) =>
    T.MathUtils.smootherstep(t, start, end);
  function pose(t: number, clock: number) {
    const lift = ease(t, 0, 1.05) - ease(t, 2.94, 4.08);
    const join = ease(t, 0.39, 1.24) - ease(t, 2.76, 3.59);
    const bow = ease(t, 1.26, 1.91) - ease(t, 2.09, 2.79);
    const nod = ease(t, 1.19, 1.86) - ease(t, 2.16, 2.84);
    spine.rotation.x = 0.14 * bow;
    neck.rotation.x = 0.16 * nod;
    head.rotation.x = 0.094 * nod;
    chest.position.y = 1.42 + 0.013 * Math.sin(clock * 1.85);
    arms.forEach((update) => update(lift, join));
  }
  pose(0, 0);
  return { root, pose };
}
