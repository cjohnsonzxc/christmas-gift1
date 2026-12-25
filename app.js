(async () => {
  const byId = (id) => document.getElementById(id);
  const canvas = byId("present");
  const scene = canvas.getContext("2d");
  const stage = canvas.parentElement;
  const experience = document.querySelector(".experience");
  const action = byId("action");
  const instruction = byId("instruction");
  const gift = window.gift;
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

  byId("gift-title").textContent = "Merry Christmas, " + gift.recipient + "!";
  byId("note").textContent = gift.note;
  byId("signature").textContent = "From, " + gift.sender;
  const photo = byId("gift-image");
  photo.alt = gift.imageAlt;
  photo.addEventListener("error", () => { photo.hidden = true; });
  photo.src = gift.image;

  const width = 560;
  const height = 460;
  const view = { x: 40, y: 20, width: 480, height: 424 };
  scene.scale(2, 2);
  scene.translate(-view.x, -view.y);

  const top = [[90, 184], [302, 126], [478, 204], [260, 268]];
  const baseTop = top.map(([x, y]) => [x, y + 24]);
  const baseBottom = top.map(([x, y]) => [x, y + 128]);
  const lidBottom = top.map(([x, y]) => [x, y + 25]);

  const lerp = (a, b, t) => a + (b - a) * t;
  const between = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const surface = ([a, b, c, d], x, y) => between(between(a, b, x), between(d, c, x), y);
  const face = (upper, lower, a, b) => [upper[a], upper[b], lower[b], lower[a]];
  const leftBase = face(baseTop, baseBottom, 0, 3);
  const rightBase = face(baseTop, baseBottom, 3, 2);
  const leftLid = face(top, lidBottom, 0, 3);
  const rightLid = face(top, lidBottom, 3, 2);
  const bowCenter = surface(top, .5, .5);
  function makeWrappingPattern() {
    const tile = document.createElement("canvas");
    tile.width = 168;
    tile.height = 152;
    const ink = tile.getContext("2d");
    ink.scale(2, 2);
    ink.lineCap = "round";

    function sprig(x, y, rotation) {
      ink.save();
      ink.translate(x, y);
      ink.rotate(rotation);
      ink.strokeStyle = "#c5d29b";
      ink.lineWidth = 1;
      ink.beginPath();
      ink.moveTo(-15, 10);
      ink.quadraticCurveTo(-1, 3, 13, -11);
      ink.stroke();

      const leaves = [
        new Path2D("M -9 7 Q -11 0 -17 -1 Q -14 -4 -15 -9 Q -11 -8 -10 -13 Q -7 -9 -3 -11 Q -5 -6 -1 -5 Q -6 -3 -9 7 Z"),
        new Path2D("M -4 4 Q 0 -2 5 -1 Q 6 2 12 1 Q 11 5 16 8 Q 11 8 11 12 Q 8 10 5 13 Q 3 9 -4 4 Z"),
        new Path2D("M 2 -1 Q 0 -6 -1 -9 Q 3 -10 3 -15 Q 6 -14 7 -19 Q 10 -16 13 -17 Q 10 -13 14 -11 Q 7 -10 2 -1 Z")
      ];
      ["#95b184", "#789e72", "#b4c394"].forEach((color, index) => {
        ink.fillStyle = color;
        ink.fill(leaves[index]);
      });
      ink.strokeStyle = "#f5e9b086";
      ink.lineWidth = .65;
      ink.stroke(new Path2D("M -12 -7 Q -9 -2 -9 5 M 10 8 Q 7 6 -1 4 M 8 -13 Q 6 -7 3 -3"));

      const berries = [[-8, 4], [-3, 6], [-7, 9]];
      berries.forEach(([bx, by]) => {
        ink.beginPath();
        ink.arc(bx, by, 2.7, 0, Math.PI * 2);
        ink.fillStyle = "#f77d6e";
        ink.fill();
        ink.strokeStyle = "#64202b";
        ink.lineWidth = .65;
        ink.stroke();
        ink.beginPath();
        ink.arc(bx - .7, by - .75, .65, 0, Math.PI * 2);
        ink.fillStyle = "#ffe2bc";
        ink.fill();
      });
      ink.restore();
    }

    function snowflake(x, y, size) {
      ink.save();
      ink.translate(x, y);
      ink.scale(size, size);
      ink.strokeStyle = "#f5deb6";
      ink.lineWidth = .95;
      for (let spoke = 0; spoke < 6; spoke++) {
        ink.beginPath();
        ink.moveTo(0, 0);
        ink.lineTo(0, -8.5);
        ink.moveTo(-2.4, -7);
        ink.lineTo(0, -4.7);
        ink.lineTo(2.4, -7);
        ink.stroke();
        ink.rotate(Math.PI / 3);
      }
      ink.restore();
    }

    sprig(24, 23, -.22);
    sprig(62, 55, 2.55);
    snowflake(64, 16, 1);
    snowflake(16, 57, .84);
    ink.fillStyle = "#eac084";
    [[44, 9], [44, 39], [79, 35], [6, 36], [35, 67], [77, 72], [8, 8]].forEach(([x, y]) => {
      ink.beginPath();
      ink.moveTo(x, y - 2.8);
      ink.lineTo(x + 1.25, y);
      ink.lineTo(x, y + 2.8);
      ink.lineTo(x - 1.25, y);
      ink.closePath();
      ink.fill();
    });
    return scene.createPattern(tile, "repeat");
  }

  function loadWrappingImage(source) {
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => resolve(null);
      image.src = source;
    });
  }

  let customWrapping = null;
  if (gift.wrappingImage) {
    action.setAttribute("aria-disabled", "true");
    const image = await loadWrappingImage(gift.wrappingImage);
    if (image) {
      const tile = document.createElement("canvas");
      tile.width = tile.height = 224;
      const size = Math.min(image.naturalWidth, image.naturalHeight);
      tile.getContext("2d").drawImage(
        image, (image.naturalWidth - size) / 2, (image.naturalHeight - size) / 2, size, size,
        0, 0, tile.width, tile.height
      );
      customWrapping = scene.createPattern(tile, "repeat");
    }
  }

  const wrapping = customWrapping || makeWrappingPattern();
  const wrappingScale = customWrapping && gift.wrappingScale > 0 ? gift.wrappingScale : 1;
  const fibers = new Path2D();
  let seed = 82;
  for (let i = 0; i < 7000; i++) {
    seed = (seed * 48271) % 2147483647;
    const x = 75 + (seed % 4200) / 10;
    seed = (seed * 48271) % 2147483647;
    const y = 100 + (seed % 3100) / 10;
    fibers.rect(x, y, .65, .65);
  }

  function polygon(points) {
    const path = new Path2D();
    path.moveTo(...points[0]);
    points.slice(1).forEach((point) => path.lineTo(...point));
    path.closePath();
    return path;
  }

  const hitbox = polygon([top[0], top[1], top[2], baseBottom[2], baseBottom[3], baseBottom[0]]);

  function gradient(ctx, x1, y1, x2, y2, stops) {
    const result = ctx.createLinearGradient(x1, y1, x2, y2);
    stops.forEach(([position, color]) => result.addColorStop(position, color));
    return result;
  }

  function paintFace(ctx, points, colors, patterned = false) {
    ctx.save();
    const path = polygon(points);
    ctx.clip(path);
    ctx.fillStyle = gradient(ctx, 100, 118, 444, 370, colors.map((color, index) => [index / (colors.length - 1), color]));
    ctx.fillRect(50, 90, 460, 325);
    ctx.fillStyle = "#fff1d515";
    ctx.fill(fibers);
    if (patterned) {
      const [origin, along] = points;
      const angle = Math.atan2(along[1] - origin[1], along[0] - origin[0]);
      ctx.translate(...origin);
      ctx.rotate(angle);
      ctx.scale(.46 * wrappingScale, (patterned === "top" ? .31 : .48) * wrappingScale);
      ctx.globalAlpha = customWrapping ? 1 : patterned === "side" ? .7 : .92;
      ctx.fillStyle = wrapping;
      ctx.fillRect(-1100, -1100, 2200, 2200);
      if (customWrapping && patterned !== "top") {
        ctx.fillStyle = patterned === "side" ? "#180b194a" : "#180b1922";
        ctx.fillRect(-1100, -1100, 2200, 2200);
      }
    }
    ctx.restore();
    ctx.strokeStyle = "#35101969";
    ctx.lineWidth = 1.1;
    ctx.stroke(path);
  }

  function paperLayer() {
    const texture = document.createElement("canvas");
    texture.width = width * 2;
    texture.height = height * 2;
    const ink = texture.getContext("2d");
    ink.scale(2, 2);
    return { texture, ink };
  }

  const intact = paperLayer();
  const remaining = paperLayer();
  paintFace(intact.ink, leftBase, ["#be3949", "#9c2538", "#671426"], true);
  paintFace(intact.ink, rightBase, ["#aa3044", "#7d1e31", "#68192b"], "side");
  paintFace(intact.ink, top, ["#e26361", "#c63c4a", "#9c263b"], "top");
  paintFace(intact.ink, leftLid, ["#c6484a", "#9a2939", "#7f2636"], true);
  paintFace(intact.ink, rightLid, ["#ad3a4e", "#90263b", "#721d32"], "side");

  // Shared outlines let the five patches join without visible seams before a swipe.
  const outside = [[55, 86], [510, 86], [510, 432], [55, 432]];
  const inside = [[193, 181], [357, 173], [374, 307], [187, 324]];
  function jagged(a, b) {
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const count = Math.ceil(length / 9);
    const normal = [(a[1] - b[1]) / length, (b[0] - a[0]) / length];
    const offsets = [2, -7, 4, -2, 9, -4, 1, -6, 3, .5, 6];
    return [a, ...Array.from({ length: count - 1 }, (_, i) => {
      const point = between(a, b, (i + 1) / count);
      const offset = offsets[(i + Math.floor(a[0])) % offsets.length];
      return [point[0] + normal[0] * offset, point[1] + normal[1] * offset];
    }), b];
  }

  const rays = outside.map((point, i) => jagged(point, inside[i]));
  const edges = inside.map((point, i) => jagged(point, inside[(i + 1) % 4]));
  const region = (i) => {
    const next = (i + 1) % 4;
    return [outside[i], ...rays[next], ...edges[i].slice().reverse(), ...rays[i].slice().reverse()];
  };

  function makePatch(points, pivot, exit) {
    const cut = polygon(points);
    const { texture, ink } = paperLayer();
    ink.save();
    ink.clip(cut);
    ink.drawImage(intact.texture, 0, 0, width, height);
    ink.restore();
    ink.globalCompositeOperation = "source-atop";
    ink.lineWidth = 7;
    ink.strokeStyle = "#e6bd90";
    ink.stroke(cut);
    ink.lineWidth = 2;
    ink.strokeStyle = "#fff0ca";
    ink.stroke(cut);
    return { cut, texture, pivot, exit, motion: 0 };
  }

  const sections = [
    makePatch(region(3), [149, 280], [-105, 38, -.53]),
    makePatch(region(1), [411, 274], [110, 29, .49]),
    makePatch(region(0), [284, 155], [37, -100, .42]),
    makePatch(region(2), [266, 347], [-47, 111, -.44]),
    makePatch(edges.flat(), [279, 246], [87, -91, .53])
  ];

  function updateRemainingPaper() {
    const ink = remaining.ink;
    ink.clearRect(0, 0, width, height);
    ink.drawImage(intact.texture, 0, 0, width, height);
    ink.save();
    for (const { cut } of sections.slice(0, swipes)) {
      // Shade the paper still attached to the box and expose its pale torn edge.
      ink.globalCompositeOperation = "source-atop";
      ink.strokeStyle = "#702936";
      ink.lineWidth = 15;
      ink.stroke(cut);
      ink.strokeStyle = "#d3ab80";
      ink.lineWidth = 10;
      ink.stroke(cut);
      ink.strokeStyle = "#fff0ce";
      ink.lineWidth = 3;
      ink.stroke(cut);
      ink.globalCompositeOperation = "destination-out";
      ink.fill(cut);
    }
    ink.restore();
  }

  const fragments = [
    polygon([[-4, -2], [3, -4], [2, -1], [5, 1], [-3, 4]]),
    polygon([[-3, -2], [1, -3], [4, 2], [1, 2], [-2, 4]]),
    polygon([[-4, 1], [0, -3], [4, -2], [2, 3]]),
    polygon([[-3, 0], [-1, -3], [1, -1], [4, 0], [1, 4]])
  ];

  function drawPaper() {
    scene.drawImage(remaining.texture, 0, 0, width, height);
    for (const { texture, pivot: [px, py], exit: [x, y, twist], motion } of sections) {
      if (motion <= 0 || motion >= 1) continue;
      scene.save();
      scene.globalAlpha = 1 - motion ** 2;
      scene.translate(px + x * motion, py + y * motion - 15 * Math.sin(motion * Math.PI));
      scene.rotate(twist * motion);
      scene.scale(1 - motion * .35, 1 - motion * .30);
      scene.drawImage(texture, -px, -py, width, height);
      scene.restore();
      fragments.forEach((fragment, i) => {
        const spread = (i - 1.5) * 18;
        scene.save();
        scene.globalAlpha = Math.sin(motion * Math.PI);
        scene.translate(px + (x + spread) * motion, py + (y + spread) * motion + 42 * motion ** 2);
        scene.rotate((i % 2 === 0 ? 1 : -1) * motion * 4);
        scene.fillStyle = i % 2 === 0 ? "#e8c597" : "#c54b50";
        scene.fill(fragment);
        scene.restore();
      });
    }
  }

  function band(points, start, end, vertical = false) {
    return vertical
      ? [surface(points, start, 0), surface(points, end, 0), surface(points, end, 1), surface(points, start, 1)]
      : [surface(points, 0, start), surface(points, 1, start), surface(points, 1, end), surface(points, 0, end)];
  }

  function ribbon(points, shades, vertical = false) {
    const [a, b, c, d] = points;
    const path = polygon(points);
    const to = vertical ? b : d;
    scene.fillStyle = gradient(scene, ...a, ...to, [
      [0, shades[0]], [.13, shades[1]], [.48, shades[2]], [.82, shades[1]], [1, shades[0]]
    ]);
    scene.fill(path);
    scene.strokeStyle = "#6a301d9e";
    scene.lineWidth = .85;
    scene.stroke(path);
    scene.strokeStyle = "#fff3b79e";
    scene.lineWidth = .65;
    scene.stroke(polygon([between(a, d, .07), between(b, c, .07), between(b, c, .93), between(a, d, .93)]));
  }

  function drawRibbon(t) {
    scene.save();
    const release = Math.max(0, (t - .35) / .65);
    scene.globalAlpha = 1 - release;
    const shadowGold = ["#a85f24", "#dea24d", "#ffd17e"];
    const topGold = ["#bf7c30", "#f4c46e", "#ffebae"];
    const fullLeft = face(top, baseBottom, 0, 3);
    const fullRight = face(top, baseBottom, 3, 2);
    ribbon(band(fullLeft, .428 - t * .1, .565 - t * .1, true), shadowGold, true);
    ribbon(band(fullRight, .428 + t * .1, .565 + t * .1, true), ["#8d481d", "#be7830", "#e7a64d"], true);
    ribbon(band(top, .428 - t * .23, .565 - t * .23), topGold);
    ribbon(band(top, .428 + t * .25, .565 + t * .25, true), topGold, true);

    scene.translate(bowCenter[0], bowCenter[1] - 12);

    const tails = [
      new Path2D("M 0 3 C -27 3 -50 21 -75 34 C -93 43 -111 42 -129 51 L -102 55 L -109 70 C -75 55 -51 54 -29 36 C -13 23 -1 15 9 12 Z"),
      new Path2D("M 4 1 C 29 1 51 17 70 29 C 91 41 112 38 130 42 L 110 49 L 124 64 C 94 59 77 59 52 43 C 34 31 17 17 -1 13 Z")
    ];
    const loops = [
      new Path2D("M -1 8 C -37 -16 -73 -61 -98 -57 C -123 -53 -104 -12 -83 -2 C -63 8 -24 17 -1 8 Z M -13 5 C -44 -1 -79 -9 -93 -31 C -102 -44 -103 -48 -97 -47 C -73 -44 -43 -14 -13 5 Z"),
      new Path2D("M 1 8 C 35 -20 79 -57 100 -58 C 118 -59 118 -28 100 -10 C 80 9 31 16 1 8 Z M 15 5 C 50 -4 84 -15 97 -32 C 105 -43 106 -49 101 -48 C 81 -46 39 -12 15 5 Z")
    ];
    scene.lineJoin = "round";
    scene.fillStyle = gradient(scene, 0, 8, 22, 65, [[0, "#fff0b0"], [.54, "#e3a44b"], [1, "#a95825"]]);
    scene.strokeStyle = "#743719";
    scene.lineWidth = 1.4;
    tails.forEach((path, i) => {
      const side = i === 0 ? -1 : 1;
      scene.save();
      scene.translate(side * 82 * t, t * (i === 0 ? 42 : 17));
      scene.rotate(side * .36 * t);
      scene.scale(1 + .2 * t, 1 - .52 * t);
      scene.fill(path);
      scene.stroke(path);
      scene.restore();
    });
    scene.fillStyle = gradient(scene, 0, -59, 8, 12, [[0, "#e0a348"], [.23, "#fff2ba"], [.56, "#bb6a23"], [.8, "#ffda83"], [1, "#a2571e"]]);
    loops.forEach((path, i) => {
      const side = i === 0 ? -1 : 1;
      scene.save();
      scene.translate(side * 108 * release, -24 * release);
      scene.rotate(side * .35 * t);
      scene.scale(1 + .14 * t, Math.max(.08, 1 - t * 1.3));
      scene.fill(path, "evenodd");
      scene.stroke(path);
      scene.restore();
    });
    scene.fillStyle = gradient(scene, -17, -11, 17, 12, [[0, "#bb722e"], [.38, "#fff0ad"], [.64, "#ecb456"], [1, "#aa611e"]]);
    const knot = new Path2D("M -16 -5 Q -8 -15 6 -13 Q 19 -12 18 -3 L 16 10 Q 12 17 -2 15 Q -15 16 -17 7 Z");
    scene.scale(1 - .85 * t, 1 - .93 * t);
    scene.fill(knot);
    scene.stroke(knot);
    scene.restore();
  }

  const cardOutline = new Path2D("M -68 -48 H 68 Q 74 -48 74 -42 V 42 Q 74 48 68 48 H -68 Q -74 48 -74 42 V -42 Q -74 -48 -68 -48 Z");
  const foilStar = polygon([[0, -17], [4, -4], [17, 0], [4, 4], [0, 17], [-4, 4], [-17, 0], [-4, -4]]);

  function drawCard(motion) {
    scene.save();
    // The front rim conceals the lower edge of the card as it rises.
    scene.clip(polygon([[180, 20], [390, 20], [358, 232], [258, 262], [196, 234]]));
    scene.translate(lerp(270, 282, motion), lerp(301, 136, motion));
    scene.rotate(lerp(-.16, -.035, motion));
    const scale = lerp(.68, 1.1, motion);
    scene.scale(scale, scale);
    scene.shadowColor = "#2d141c9e";
    scene.shadowBlur = 17;
    scene.shadowOffsetY = 8;
    scene.fillStyle = gradient(scene, -70, -48, 70, 48, [[0, "#fff5e2"], [.6, "#f3ddbc"], [1, "#dfbc8b"]]);
    scene.fill(cardOutline);
    scene.shadowColor = "transparent";
    scene.strokeStyle = "#9e713f";
    scene.lineWidth = .9;
    scene.stroke(cardOutline);
    scene.strokeStyle = "#bd884d";
    scene.strokeRect(-66, -40, 132, 80);
    scene.strokeStyle = "#d7ad74";
    scene.strokeRect(-62, -36, 124, 72);
    scene.fillStyle = gradient(scene, -17, -17, 17, 17, [[0, "#9b5b31"], [.45, "#f3ce82"], [1, "#a96b34"]]);
    scene.fill(foilStar);
    scene.restore();
  }

  let state;
  let swipes;
  let gesture;
  let revision = 0;
  let bowMotion;
  let lidMotion;
  let cardMotion;

  function draw() {
    scene.clearRect(view.x, view.y, view.width, view.height);
    scene.save();
    scene.translate(287, 382);
    scene.scale(1, .235);
    const shadow = scene.createRadialGradient(0, 0, 22, 0, 0, 218);
    shadow.addColorStop(0, "#16070ed9");
    shadow.addColorStop(.61, "#1b0915a6");
    shadow.addColorStop(1, "#1b091500");
    scene.fillStyle = shadow;
    scene.fillRect(-218, -218, 436, 436);
    scene.restore();

    paintFace(scene, leftBase, ["#d3ab79", "#b68a5f", "#78533c"]);
    paintFace(scene, rightBase, ["#a47855", "#875942", "#643b33"]);
    paintFace(scene, baseTop, ["#a37049", "#7c4731"]);
    paintFace(scene, baseTop.map((point) => between(point, bowCenter, .09)), ["#51291e", "#2e1614"]);
    if (lidMotion > 0) {
      scene.save();
      scene.globalAlpha = Math.min(1, lidMotion * 2);
      const glow = scene.createRadialGradient(284, 225, 8, 284, 225, 154);
      glow.addColorStop(0, "#ffe3a9b0");
      glow.addColorStop(1, "#fcb87a00");
      scene.fillStyle = glow;
      scene.fillRect(126, 65, 320, 317);
      scene.restore();
    }
    if (lidMotion < 1) {
      const slide = Math.max(0, (lidMotion - .32) / .68);
      scene.save();
      scene.translate(bowCenter[0] + 226 * slide ** 2, bowCenter[1] - 146 * lidMotion);
      scene.rotate(-.22 * slide);
      scene.scale(1 - .24 * slide, 1 - .35 * slide);
      scene.translate(-bowCenter[0], -bowCenter[1]);
      scene.globalAlpha = 1 - slide ** 3;
      paintFace(scene, top, ["#edcca0", "#d5aa78", "#ae7856"]);
      paintFace(scene, leftLid, ["#e1b481", "#ba8a62", "#a06c52"]);
      paintFace(scene, rightLid, ["#c2976f", "#a97853", "#885742"]);
      scene.restore();
    }

    drawPaper();
    if (bowMotion < 1) drawRibbon(bowMotion);
    if (cardMotion > 0) drawCard(cardMotion);
  }

  const copy = {
    bow: ["Tap to untie the bow", "◎"],
    unwrap: ["Swipe to unwrap the present", "↔"],
    lid: ["Swipe up to remove the lid", "↑"]
  };

  function setState(next) {
    state = next;
    stage.dataset.state = next;
    const step = copy[next];
    action.setAttribute("aria-disabled", String(!step));
    if (!step) return;

    const [hint, icon] = step;
    instruction.textContent = hint;
    byId("gesture-icon").textContent = icon;
    const count = byId("swipe-count");
    count.hidden = next !== "unwrap";
    if (next === "unwrap") {
      const remaining = sections.length - swipes;
      count.textContent = "●".repeat(swipes) + "○".repeat(remaining);
      const detail = document.createElement("span");
      detail.className = "sr-only";
      detail.textContent = ". " + remaining + (remaining === 1 ? " swipe left." : " swipes left.");
      instruction.append(detail);
    }
  }

  function animate(duration, update, done, ease = (t) => 1 - (1 - t) ** 3) {
    const run = revision;
    const start = performance.now();
    function frame(now) {
      if (run !== revision) return;
      const fraction = reducedMotion.matches ? 1 : Math.min((now - start) / duration, 1);
      update(ease(fraction));
      draw();
      if (fraction < 1) requestAnimationFrame(frame);
      else done();
    }
    requestAnimationFrame(frame);
  }

  const smooth = (t) => t * t * (3 - 2 * t);

  function untie() {
    setState("untying");
    animate(710, (value) => { bowMotion = value; }, () => setState("unwrap"), smooth);
  }

  function peel() {
    const section = sections[swipes];
    section.motion = .001;
    swipes += 1;
    updateRemainingPaper();
    const finished = swipes === sections.length;
    setState(finished ? "unwrapping" : "unwrap");
    if (finished) byId("swipe-count").textContent = "●".repeat(sections.length);
    animate(525, (value) => { section.motion = value; }, () => {
      if (finished) setState("lid");
    });
  }

  function open() {
    setState("opening");
    animate(850, (value) => { lidMotion = value; }, () => {
      animate(780, (value) => { cardMotion = value; }, () => {
        experience.hidden = true;
        byId("reveal").hidden = false;
        byId("gift-title").focus({ preventScroll: true });
        window.scrollTo(0, 0);
      }, smooth);
    }, smooth);
  }

  function activate() {
    if (state === "bow") untie();
    else if (state === "unwrap") peel();
    else if (state === "lid") open();
  }

  function reset() {
    revision += 1;
    gesture = null;
    swipes = lidMotion = cardMotion = bowMotion = 0;
    sections.forEach((section) => { section.motion = 0; });
    updateRemainingPaper();
    draw();
    byId("reveal").hidden = true;
    experience.hidden = false;
    setState("bow");
  }

  function pointAt(event) {
    const rect = canvas.getBoundingClientRect();
    return [
      view.x + (event.clientX - rect.left) * view.width / rect.width,
      view.y + (event.clientY - rect.top) * view.height / rect.height
    ];
  }

  function hit(path, point) {
    return scene.isPointInPath(path, (point[0] - view.x) * 2, (point[1] - view.y) * 2);
  }

  action.addEventListener("click", activate);
  byId("replay").addEventListener("click", () => {
    reset();
    action.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  });

  canvas.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0 || !(state in copy)) return;
    const start = pointAt(event);
    const [x, y] = start;
    const onBow = x >= 132 && x <= 430 && y >= 112 && y <= 244;
    if (state === "bow" ? !onBow : !hit(hitbox, start)) return;
    gesture = { id: event.pointerId, start, state };
    canvas.setPointerCapture(event.pointerId);
  });

  canvas.addEventListener("pointerup", (event) => {
    if (gesture?.id !== event.pointerId) return;
    const { start, state: startedIn } = gesture;
    gesture = null;
    if (startedIn !== state) return;

    const end = pointAt(event);
    const dx = end[0] - start[0];
    const dy = end[1] - start[1];
    const distance = Math.hypot(dx, dy);
    if (state === "bow" && distance < 20) untie();
    else if (state === "unwrap" && distance >= 43) peel();
    else if (state === "lid" && dy <= -43 && -dy > Math.abs(dx) * .75) open();
  });

  function clearGesture(event) {
    if (gesture?.id === event.pointerId) gesture = null;
  }
  canvas.addEventListener("lostpointercapture", clearGesture);
  canvas.addEventListener("pointercancel", clearGesture);

  reset();
})();
