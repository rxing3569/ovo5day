// SR paper workshop. Pieces use a centred 100-unit cutting mat.
export function cutCollection({
  save,
  makers,
  items,
  drumstick,
  rect: r,
  dot: d,
  path: p,
  repeat: rep,
  group: turn,
  star,
  stroke: line,
}) {
  const ink = "#384d60",
    milk = "#fff4d7",
    red = "#e85352",
    gold = "#ffbd39",
    leaf = "#479a64",
    ice = "#60c7de",
    wood = "#ac623e",
    rose = "#ee79aa",
    lilac = "#9763c4";
  const colors = [
    red,
    "#d77936",
    "#4fb887",
    "#5455af",
    "#f6b62f",
    "#c72848",
    rose,
    "#51a9e2",
    "#f39820",
    "#189c97",
    lilac,
    "#f66449",
  ];
  const at = (s, x, y, z = 1, a = 0) =>
    '<g transform="translate(' +
    x +
    " " +
    y +
    ") rotate(" +
    a +
    ") scale(" +
    z +
    ') translate(-50 -50)">' +
    s +
    "</g>";
  const ring = (x, y, t, w, c) =>
    '<circle cx="' +
    x +
    '" cy="' +
    y +
    '" r="' +
    t +
    '" fill="none" stroke="' +
    c +
    '" stroke-width="' +
    w +
    '"/>';
  const oval = (x, y, w, h, c) =>
    '<ellipse cx="' +
    x +
    '" cy="' +
    y +
    '" rx="' +
    w +
    '" ry="' +
    h +
    '" fill="' +
    c +
    '"/>';
  const trio = (s, n) =>
    n === 1
      ? s
      : n === 2
        ? at(s, 34, 55, 0.65, -18) + at(s, 67, 47, 0.61, 17)
        : at(s, 50, 30, 0.58) +
          at(s, 30, 67, 0.56, -15) +
          at(s, 69, 67, 0.59, 18);
  const flag = (c) => r(48, 14, 5, 68, ink) + p("M51 12L87 24L51 40Z", c);
  const heart = p("M50 88L16 53C-5 25 31 2 50 29C69 2 105 25 84 53Z", red);
  const tie =
    p(
      "M50 42Q-1 1 12 62L35 57L24 89L50 70L76 89L65 57L88 62Q101 1 50 42",
      red,
    ) + d(50, 50, 13, gold);
  const wheel = d(50, 50, 36, ink) + d(50, 50, 20, milk) + d(50, 50, 9, ice);
  const flower =
    rep(6, (i) => turn(60 * i, d(50, 26, 15, rose))) + d(50, 50, 15, gold);
  const gear =
    rep(8, (i) => turn(45 * i, r(42, 9, 16, 23, ink))) +
    d(50, 50, 30, ink) +
    d(50, 50, 16, gold);
  const bolt = p("M53 7L17 55H44L33 93L84 39H58L70 7Z", gold);
  const fruit =
    d(50, 50, 39, gold) +
    d(50, 50, 32, milk) +
    rep(6, (i) => turn(60 * i, p("M50 47L40 22Q50 16 60 22Z", gold)));
  const aim = [37, 28, 19, 10]
    .map((t, i) => d(50, 50, t, [lilac, milk, red, gold][i]))
    .join("");
  const iceGem =
    p("M10 33L27 12H73L90 33L50 90Z", ice) +
    p("M10 33H41L50 90Z", "#408ac0") +
    p("M26 12H63L40 33Z", milk);
  const corn =
    d(35, 50, 21, gold) +
    d(62, 53, 21, "#ee922b") +
    d(50, 33, 22, "#ffe38e") +
    oval(44, 31, 10, 5, milk);
  const cloud = (c) =>
    d(32, 48, 22, c) +
    d(65, 49, 25, c) +
    d(50, 30, 22, c) +
    oval(48, 60, 27, 16, c) +
    oval(39, 25, 10, 5, milk);
  const dog = turn(
    -25,
    r(8, 25, 84, 50, gold, 22) +
      r(6, 37, 88, 25, "#bf4735", 12) +
      line("M18 49l10-6 10 12 10-12 10 12 10-12 10 6", milk, 5),
  );
  const pop = (c) => r(45, 48, 9, 42, wood) + at(cloud(c), 51, 38, 0.92);
  const bowl = (c) =>
    p("M8 45Q18 86 50 82Q82 86 92 45Z", c) +
    r(7, 42, 86, 10, milk) +
    r(28, 80, 44, 7, ink);
  const cup = (c) =>
    p("M20 29H80L69 88H31Z", c) +
    r(15, 26, 70, 9, milk) +
    line("M54 45L61 12H79", ink, 6) +
    p("M25 42H39L43 78H34Z", milk);
  const popcorn = (c) =>
    rep(5, (i) => d(23 + 13 * i, 32 - (i % 2) * 11, 13, i % 2 ? milk : gold)) +
    p("M11 36H89L77 87H23Z", c) +
    p("M24 36H36L41 87H31ZM64 36H76L69 87H59Z", milk);
  const cone = (n) =>
    p("M22 44H78L50 94Z", "#da8646") +
    line("M31 56L58 69M69 56L42 69", gold, 4) +
    rep(n, (i) =>
      oval(50 + (i % 2) * 4, 45 - i * 13, 30 - i * 5, 16, [rose, ice, gold][i]),
    );
  const trophy = (c) =>
    ring(50, 38, 29, 9, c) +
    r(44, 52, 12, 30, c) +
    p("M25 17H75Q75 68 50 66Q25 68 25 17", c) +
    r(24, 77, 52, 12, ink) +
    star(50, 39, milk);
  const jar = (c) =>
    r(21, 26, 58, 62, c, 16) +
    r(25, 14, 50, 16, wood) +
    r(22, 43, 56, 25, milk) +
    d(50, 55, 9, c);
  const parcel = (c) =>
    r(15, 37, 70, 52, c) +
    r(10, 31, 80, 14, c) +
    r(43, 37, 14, 52, milk) +
    at(tie, 50, 28, 0.65);
  const ticket = (c) =>
    turn(
      -24,
      r(8, 25, 84, 50, c, 7) +
        rep(4, (i) => r(64, 27 + i * 12, 3, 7, milk)) +
        at(star(50, 50, milk), 36, 50, 1.55),
    );
  const loops = (c) =>
    ring(50, 50, 32, 12, c) + line("M25 40Q30 27 46 22", milk, 4);
  const post =
    r(43, 10, 14, 66, wood) + r(17, 73, 66, 13, wood) + d(50, 16, 10, gold);
  const gun =
    r(25, 37, 17, 43, wood) +
    r(12, 23, 62, 30, lilac) +
    r(65, 28, 24, 18, ink) +
    d(31, 38, 9, gold);
  const medal = (c) =>
    p("M13 10H36L55 47L65 10H87L65 60H34Z", red) +
    d(50, 63, 28, c) +
    star(50, 63, milk);
  const tart = (c) =>
    p("M16 49H84L72 86H28Z", wood) +
    oval(50, 47, 38, 18, c) +
    oval(50, 39, 23, 12, milk);
  const tower = (c) =>
    r(28, 35, 44, 52, c) +
    p("M17 38L50 6L83 38Z", ink) +
    r(39, 61, 22, 26, milk) +
    d(50, 44, 8, gold);
  const extra = [
    [
      corn,
      trio(corn, 3),
      at(popcorn(red), 50, 58, 0.79),
      popcorn(red),
      popcorn(gold) + turn(15, r(34, 16, 36, 16, "#ffe17a")),
      popcorn(wood) + at(corn, 53, 57, 0.39),
      popcorn(lilac) + at(cloud(ice), 46, 28, 0.5),
      parcel(red) + at(corn, 28, 62, 0.45),
    ],
    [
      trio(r(21, 21, 58, 58, milk) + p("M21 21L40 42V79L21 71Z", B()), 3),
      trio(iceGem, 3) + at(heart, 48, 46, 0.48),
      pop(rose),
      trio(pop(ice), 2) + at(pop(rose), 54, 60, 0.76),
      rep(3, (i) =>
        at(cloud([rose, ice, gold][i]), 50, 61 - i * 15, 0.88 - i * 0.1),
      ) + r(46, 69, 7, 24, wood),
      r(46, 52, 7, 40, wood) + at(heart, 49, 38, 0.83),
      d(26, 23, 15, rose) +
        d(74, 23, 15, rose) +
        pop(rose) +
        d(37, 41, 4, ink) +
        d(61, 41, 4, ink),
      trio(pop(rose), 3) + at(tie, 50, 68, 0.65),
    ],
    [
      r(23, 24, 54, 63, milk) +
        p("M23 26L37 10H63L77 26Z", ice) +
        r(22, 39, 56, 29, ice) +
        d(50, 54, 9, milk),
      d(50, 50, 33, rose) + oval(41, 33, 13, 7, milk),
      cone(1),
      cone(2),
      cone(3),
      at(cloud(rose), 50, 33, 0.8) + bowl(ice) + d(48, 14, 8, red),
      at(cloud(milk), 50, 37, 0.85) +
        p("M6 31Q50 82 94 31Q79 97 29 78Z", gold) +
        d(42, 23, 8, red),
      tower(ice) + at(cone(3), 50, 29, 0.62),
    ],
    [
      turn(
        -24,
        r(8, 31, 84, 40, gold, 18) +
          rep(3, (i) => r(27 + i * 17, 32, 8, 15, milk)),
      ),
      turn(-24, r(9, 38, 82, 26, red, 13) + r(23, 41, 51, 5, rose)),
      dog,
      at(dog, 48, 57, 0.97) + p("M21 29L74 21L54 55Z", gold),
      at(leafSpray(), 53, 30, 0.71) + dog,
      at(popcorn(red), 67, 36, 0.75) + at(dog, 40, 62, 0.83),
      trio(dog, 2) + at(cup(ice), 52, 29, 0.5),
      oval(50, 59, 43, 29, ink) + trio(dog, 3),
    ],
    [
      fruit,
      cup(gold),
      cup(ice) + at(fruit, 73, 33, 0.5),
      jar(leaf) + rep(3, (i) => d(67 + i * 8, 27 - i * 8, 5, ice)),
      cup(ice) + at(cloud(rose), 50, 29, 0.72),
      trio(cup(leaf), 2) + at(fruit, 74, 28, 0.45),
      cup(lilac) + at(pop(rose), 50, 30, 0.55) + at(tie, 44, 75, 0.46),
      trio(cup(ice), 3),
    ],
    [
      r(20, 9, 60, 82, milk) + at(aim, 50, 50, 0.7),
      aim,
      aim + at(gun, 68, 67, 0.56),
      d(23, 21, 15, wood) + d(77, 21, 15, wood) + aim,
      at(post, 50, 65, 0.66) + at(aim, 50, 36, 0.88) + at(bolt, 78, 54, 0.42),
      medal(lilac),
      trophy(ice),
      trophy(gold) + at(tie, 51, 64, 0.5),
    ],
    [
      loops(red),
      trio(loops(ice), 2) + at(loops(gold), 50, 65, 0.7),
      loops(wood),
      post,
      post + at(heart, 50, 25, 0.58),
      trio(post, 3) + at(loops(red), 50, 57, 0.66),
      parcel(rose) + at(loops(ice), 52, 60, 0.52),
      trophy(gold) + at(loops(red), 50, 19, 0.54),
    ],
  ];
  function B() {
    return "#c1c4de";
  }
  function leafSpray() {
    return rep(3, (i) => turn(i * 45 - 45, oval(50, 28, 12, 28, leaf)));
  }
  const emblems = [
    items[0][1],
    items[1][1],
    items[2][2],
    bolt,
    ticket(gold),
    corn,
    pop(rose),
    cone(2),
    dog,
    cup(leaf),
    aim,
    loops(red),
  ];
  const trim = [
    ink,
    "#8d5140",
    "#328e88",
    "#4443ad",
    "#c67c21",
    "#c12948",
    "#c14a8b",
    "#196ba9",
    "#b74625",
    "#087773",
    "#5f3b95",
    "#de4834",
  ];
  function make(c, n) {
    const C = colors[c],
      T = trim[c],
      m = makers[c],
      e = emblems[c];
    const top = at(e, 49, 20, 0.43);
    const feet = at(wheel, 25, 80, 0.34) + at(wheel, 75, 80, 0.34);
    const rail = r(8, 67, 84, 10, T);
    const sides = rep(2, (i) => r(10 + 70 * i, 28, 10, 48, C));
    const side = at(
      [
        gear,
        items[1][0],
        jar(ice),
        bolt,
        ticket(red),
        popcorn(red),
        heart,
        fruit,
        dog,
        fruit,
        gun,
        post,
      ][c],
      21,
      66,
      0.47,
      -12,
    );
    const awning =
      p("M8 33L20 12H80L92 33Z", C) +
      rep(7, (i) => r(8 + 12 * i, 29, 12, 12, i % 2 ? milk : T, 5));
    const panel = r(16, 36, 68, 45, T, 9) + r(23, 41, 54, 26, C);
    const body = at(m, 53, 52, 0.94);
    const wings = p("M39 58L7 27L9 47L19 68L46 78H60L84 69L92 46V24Z", gold);
    const fan = rep(7, (i) =>
      turn((i - 3) * 19, r(46, 6, 8, 47, i % 2 ? C : gold)),
    );
    return [
      at(m, 50, 49, 0.98),
      at(m, 57, 47, 0.85) + side,
      rail + feet + at(m, 50, 38, 0.79),
      at(flag(T), 25, 34, 0.68) + body + rail,
      at(e, 24, 29, 0.55, -20) + at(m, 58, 54, 0.86) + side,
      sides + rail + at(m, 50, 48, 0.8) + top + feet,
      wings + at(m, 50, 50, 0.84) + at(medal(gold), 26, 68, 0.44),
      at(m, 50, 53, 0.89) + at(tie, 48, 20, 0.52) + side + feet,
      fan + body + rail + at(trophy(gold), 21, 67, 0.51),
      // higher normal items
      at(e, 50, 36, 0.76) +
        p("M9 46H91L80 85H20Z", wood) +
        r(14, 54, 72, 8, gold) +
        r(41, 44, 14, 39, T),
      feet + rail + at(e, 51, 40, 0.8) + r(8, 30, 8, 40, T),
      feet +
        r(10, 36, 60, 40, C) +
        p("M67 46H83L93 65V77H67Z", T) +
        r(72, 52, 9, 9, ice) +
        at(e, 39, 46, 0.62),
      panel + awning + at(e, 50, 58, 0.54),
      r(75, 12, 12, 60, T) +
        p("M9 81V38L35 18V36L60 18V36L88 23V81Z", C) +
        at(e, 50, 54, 0.58) +
        rail,
      r(25, 10, 49, 78, C) +
        rep(4, (i) => r(30, 17 + i * 16, 39, 8, milk)) +
        at(e, 57, 57, 0.74) +
        r(15, 82, 70, 7, T),
      trio(tower(C), 3) + at(e, 50, 47, 0.57) + at(flag(T), 56, 19, 0.39),
    ][n];
  }
  const bench =
    r(15, 51, 12, 36, wood) +
    r(73, 51, 12, 36, wood) +
    r(8, 41, 84, 14, wood) +
    r(28, 57, 44, 14, gold);
  const racks =
    rep(3, (i) => r(10, 23 + i * 26, 80, 7, wood)) +
    r(9, 13, 8, 76, ink) +
    r(83, 13, 8, 76, ink);
  const arm =
    turn(25, r(21, 18, 14, 57, red)) +
    r(33, 14, 39, 12, red) +
    d(38, 20, 10, ink) +
    d(71, 20, 8, gold) +
    line("M70 22V43L81 51", ink, 6);
  const van = make(0, 11);
  const chimney = r(61, 10, 14, 52, wood) + r(57, 10, 22, 9, red);
  const plant =
    p("M9 87V42L35 26V43L62 27V43L90 26V87Z", ink) +
    rep(3, (i) => r(16 + i * 24, 52, 16, 22, gold));
  const turbine =
    r(46, 32, 8, 56, ink) +
    rep(3, (i) =>
      at(turn(i * 120, p("M50 50L44 7L56 17Z", ice)), 50, 39, 0.85),
    ) +
    d(50, 39, 9, ink);
  const water =
    p("M50 6Q111 83 50 90Q-11 83 50 6Z", ice) + oval(36, 62, 6, 12, milk);
  const washer =
    r(21, 9, 58, 82, ice, 8) +
    r(24, 15, 34, 9, milk) +
    d(68, 19, 5, red) +
    d(50, 55, 24, ink) +
    d(50, 55, 17, milk) +
    oval(50, 62, 14, 8, ice);
  const vacuum =
    line("M29 61Q7 11 36 18Q63 18 80 76", ink, 7) +
    r(64, 74, 28, 9, ink) +
    r(12, 44, 50, 36, leaf, 14) +
    d(27, 73, 12, ink) +
    d(27, 73, 6, milk);
  const solar =
    turn(
      -16,
      r(12, 20, 76, 54, lilac) +
        rep(3, (i) => r(27 + i * 19, 21, 3, 52, milk)) +
        r(12, 44, 76, 4, milk),
    ) +
    r(47, 69, 8, 15, ink) +
    r(24, 81, 52, 6, ink) +
    d(73, 16, 11, gold);
  const steel =
    p("M43 12H57L74 90H61L50 32L39 90H26Z", ink) +
    rep(3, (i) => r(27 - i * 7, 20 + i * 21, 46 + i * 14, 7, lilac));
  const roof = p("M6 41L50 8L94 41Z", red);
  const shed = r(15, 38, 70, 47, wood) + r(28, 50, 44, 35, milk) + roof;
  const industry = [
    [
      van,
      bench + at(items[0][3], 50, 25, 0.49),
      at(gear, 47, 30, 0.64) + bench,
      bench + arm,
      arm + railBelt(),
      shed + at(gear, 50, 58, 0.6),
      chimney + plant + at(gear, 51, 54, 0.81),
    ],
    [
      racks + rep(3, (i) => at(items[1][4], 48, 17 + i * 26, 0.37)),
      racks + rep(3, (i) => at(items[1][2], 48, 15 + i * 26, 0.46)),
      trio(items[1][5], 2) + r(10, 70, 80, 14, wood),
      shed + at(items[1][4], 50, 61, 0.53),
      shed + at(items[1][2], 50, 61, 0.61),
      trio(shed, 2) + at(flag(red), 50, 22, 0.53),
      at(steel, 29, 48, 0.92) + at(shed, 64, 62, 0.72),
    ],
    [
      vacuum,
      washer,
      at(washer, 61, 57, 0.8) + trio(at(water, 36, 46, 0.45), 2),
      shed + at(water, 50, 60, 0.54),
      at(washer, 30, 60, 0.77) +
        at(vacuum, 66, 62, 0.73) +
        at(leafSpray(), 53, 28, 0.45),
      plant + at(water, 50, 36, 0.72),
      tower(leaf) + at(water, 52, 33, 0.59) + at(leafSpray(), 54, 22, 0.42),
    ],
    [
      steel,
      turbine,
      solar,
      trio(cellUnit(), 2),
      chimney + plant + at(bolt, 50, 58, 0.67),
      at(turbine, 33, 41, 0.83) + at(solar, 62, 66, 0.7),
      tower(lilac) + at(bolt, 56, 42, 0.8),
    ],
  ];
  function railBelt() {
    return (
      r(8, 60, 84, 25, ink, 12) + rep(4, (i) => d(20 + i * 20, 72, 6, milk))
    );
  }
  function cellUnit() {
    return (
      r(18, 23, 64, 62, lilac) + r(31, 12, 36, 12, ink) + at(bolt, 50, 52, 0.69)
    );
  }
  const rare = [
    gear,
    iceGem,
    flower,
    bolt,
    medal(gold),
    corn,
    heart,
    fruit,
    dog,
    iceGem,
    aim,
    tie,
  ];
  for (let c = 0; c < 12; c++) {
    const id = "G" + String(c + 1).padStart(2, "0") + "_";
    const col = trim[c],
      e = rare[c];
    const low = c < 5 ? items[c] : extra[c - 5];
    const gems = [
      trio(at(e, 50, 50, 0.77), 2),
      p("M32 10H68L59 29Q96 86 61 86H30Q6 74 41 29Z", col) +
        at(e, 50, 57, 0.59),
      jar(col) + at(e, 50, 54, 0.49),
      parcel(col) + at(e, 50, 65, 0.46),
      wreath(e, col),
    ];
    for (let i = 0; i < 9; i++) save(id + "P0" + (i + 1), make(c, i));
    for (let i = 0; i < 15; i++) {
      let art = i < 8 ? low[i] : make(c, i + 1);
      if (c < 4 && i >= 8) art = industry[c][i - 8];
      if (c === 0 && i === 7) art = items[0][7] + at(gear, 47, 56, 0.49);
      if (c === 4 && i >= 8)
        art = [
          r(20, 12, 61, 76, red) + at(ticket(gold), 49, 46, 0.72),
          trio(ticket(ice), 3),
          parcel(gold),
          parcel(ice) + at(iceGem, 49, 63, 0.57),
          parcel(lilac) + at(medal(gold), 51, 55, 0.71),
          r(19, 9, 62, 82, leaf) +
            ring(50, 43, 18, 3, milk) +
            r(34, 69, 32, 5, milk),
          turn(
            39,
            ring(50, 30, 19, 10, gold) +
              r(44, 49, 12, 42, gold) +
              r(51, 70, 20, 9, gold),
          ),
        ][i - 8];
      save(
        id + "I" + String(i + 1).padStart(2, "0"),
        at(art, 50, 50, 0.94, i < 8 && i % 2 ? -5 : 0),
      );
    }
    if (c === 5) gems[0] = trio(turnedSugar(), 3);
    if (c === 6) gems[0] = trio(flower, 2);
    if (c === 7)
      gems[0] = trio(d(50, 50, 28, red) + at(leafSpray(), 50, 22, 0.35), 3);
    if (c === 8) gems[0] = trio(turnedSugar(), 2);
    if (c === 10)
      gems.splice(
        0,
        5,
        medal(wood),
        medal(ice),
        medal(gold),
        trio(medal(rose), 2),
        wreath(medal(gold), lilac),
      );
    if (c === 11)
      gems.splice(
        0,
        5,
        turn(30, r(35, 12, 29, 76, rose)),
        trio(tie, 2),
        tie,
        parcel(red),
        wreath(tie, gold),
      );
    function turnedSugar() {
      return turn(
        35,
        r(16, 19, 64, 62, c === 5 ? wood : gold, 10) + r(24, 23, 14, 53, milk),
      );
    }
    if (c >= 5) gems.forEach((s, i) => save(id + "R0" + (i + 1), s));
  }
  function wreath(e, col) {
    return (
      rep(10, (i) => turn(36 * i, oval(50, 21, 9, 14, col))) +
      d(50, 50, 27, gold) +
      at(e, 50, 50, 0.56)
    );
  }
  const coin =
    d(50, 50, 39, "#ce7925") +
    d(50, 46, 37, gold) +
    ring(50, 46, 28, 3, milk) +
    star(50, 45, milk);
  const cell =
    r(36, 10, 28, 10, ink) +
    r(23, 17, 54, 73, leaf, 9) +
    r(30, 24, 40, 56, "#a9da71") +
    at(drumstick, 50, 51, 0.5);
  for (let i = 0; i < 5; i++) {
    const golds = [
      coin,
      trio(coin, 2),
      trio(coin, 3),
      p("M33 11H69L60 32Q95 81 65 89H30Q4 81 42 32Z", wood) +
        at(coin, 50, 60, 0.6),
      bowl(red) + trio(at(coin, 50, 34, 0.66), 3),
    ][i];
    const chest =
      r(12, 24, 76, 61, [wood, ice, red, lilac, ink][i], 9) +
      r(9, 46, 82, 9, gold) +
      r(42, 42, 16, 22, gold) +
      d(50, 51, 4, ink);
    save("bonus42-" + (i + 1), golds);
    save(
      "bonus40-" + (i + 1),
      [
        chest,
        at(chest, 50, 55, 0.94) + at(coin, 49, 24, 0.47),
        trio(chest, 2),
        at(chest, 50, 55, 0.93) + at(iceGem, 50, 24, 0.6),
        wreath(chest, gold),
      ][i],
    );
    save(
      "bonus41-" + (i + 1),
      [
        at(chest,50,60,.87)+at(drumstick,50,32,.67),
        trio(cell, 2),
        trio(cell, 3),
        d(50, 50, 41, ice) + at(cell, 50, 50, 0.82),
        wreath(cell, lilac),
      ][i],
    );
    save(
      "bonus43-" + (i + 1),
      rep(i + 1, (j) =>
        at(
          drumstick,
          50 + (j - i / 2) * [0, 27, 21, 15, 13][i],
          50 + Math.abs(j - i / 2) * 4,
          [0.94, 0.73, 0.61, 0.52, 0.44][i],
          (j - i / 2) * 14,
        ),
      ),
    );
  }
}
