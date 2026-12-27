import { writeFileSync } from "node:fs";
const [D, R, G, B, Y, W, H, N, L] = [
  "#49595a",
  "#e57b61",
  "#599882",
  "#83b7cc",
  "#f3bc5f",
  "#fff2d3",
  "#ad7651",
  "#6e899b",
  "#b4d196",
];
const path = (d, c) => '<path d="' + d + '" fill="' + c + '"/>',
  rect = (x, y, w, h, c, r = 4) =>
    '<rect x="' +
    x +
    '" y="' +
    y +
    '" width="' +
    w +
    '" height="' +
    h +
    '" rx="' +
    r +
    '" fill="' +
    c +
    '"/>',
  dot = (x, y, r, c) =>
    '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>';
const group = (angle, s) =>
  '<g transform="rotate(' + angle + ' 50 50)">' + s + "</g>";
const repeat = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join("");
function save(id, s) {
  writeFileSync(
    "public/paper/" + id + ".svg",
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><g id="art">' +
      s +
      '</g></defs><use href="#art" stroke="white" stroke-width="9" stroke-linejoin="round"/><use href="#art"/></svg>',
  );
}
const star = (x, y, c) =>
  path("M" + x + " " + (y - 10) + "l3 6 7 1-5 5 1 8-6-4-6 4 1-8-5-5 7-1z", c);
const wheels = dot(29, 79, 9, D) + dot(72, 79, 9, D);
const handle = rect(44, 13, 11, 65, H);
const tools =
  rect(25, 19, 10, 43, N) +
  rect(21, 13, 18, 15, Y) +
  rect(59, 15, 10, 43, H) +
  rect(50, 10, 30, 13, D);
const ticket = (c) =>
  rect(12, 29, 76, 43, c, 7) +
  dot(14, 50, 6, W) +
  dot(86, 50, 6, W) +
  repeat(4, (i) => rect(66, 32 + i * 10, 3, 6, W)) +
  star(43, 50, W);
const brick = (x, y) =>
  rect(x, y, 32, 18, R, 2) + rect(x, y + 12, 32, 6, "#be574b", 1);
const jar = (x, c) => rect(x + 3, 18, 10, 13, D) + rect(x, 28, 16, 31, c);
const items = [
  [
    group(
      39,
      rect(46, 10, 8, 54, N) +
        rect(43, 10, 14, 12, N, 2) +
        rect(37, 46, 26, 43, R, 8) +
        rect(43, 54, 5, 26, Y),
    ),
    group(
      36,
      path(
        "M34 10L41 9V25L50 31L59 25V9L67 13Q79 34 58 43L60 81Q50 96 40 81L42 43Q24 33 34 10",
        N,
      ) + dot(50, 77, 5, W),
    ),
    path("M29 13L44 11L48 30H52L56 11L71 13L56 48H44Z", N) +
      group(25, rect(44, 40, 13, 50, R)) +
      group(-25, rect(44, 40, 13, 50, R)) +
      dot(50, 42, 9, D),
    group(
      31,
      rect(43, 22, 15, 64, H) +
        rect(19, 13, 62, 25, D) +
        rect(19, 12, 12, 27, B),
    ),
    group(
      35,
      rect(33, 12, 28, 58, N) +
        repeat(6, (i) => dot(60, 16 + i * 9, 5, N)) +
        rect(29, 60, 40, 27, R) +
        rect(36, 67, 25, 12, W),
    ),
    rect(24, 30, 65, 10, D) +
      rect(26, 34, 17, 47, D) +
      rect(16, 20, 52, 33, Y) +
      rect(18, 72, 35, 12, R) +
      dot(52, 36, 8, W),
    tools + rect(13, 42, 74, 39, G) + rect(12, 48, 76, 10, L) + star(50, 65, Y),
    rect(33, 17, 34, 24, D) +
      rect(10, 30, 80, 52, R) +
      rect(10, 47, 80, 9, H) +
      rect(41, 42, 18, 20, Y),
  ],
  [
    path("M10 68L22 34L48 23L62 49L87 54L92 74L44 81Z", N) +
      path("M21 34L48 23L41 54L10 68Z", B) +
      dot(66, 64, 15, D),
    group(
      -12,
      rect(13, 34, 74, 36, R) +
        rect(13, 57, 74, 14, H) +
        dot(34, 46, 7, H) +
        dot(65, 46, 7, H),
    ),
    brick(15, 54) + brick(51, 54) + brick(32, 33),
    path("M32 12H69L60 26Q88 84 70 85H27Q14 77 39 26Z", H) +
      rect(31, 25, 37, 7, Y) +
      rect(31, 47, 37, 23, W),
    repeat(3, (i) =>
      group(
        i * 9 - 12,
        rect(13, 19 + i * 23, 74, 19, i === 1 ? H : Y) +
          dot(24, 28 + i * 23, 3, D),
      ),
    ),
    group(
      35,
      repeat(
        3,
        (i) =>
          rect(24 + 18 * i, 13, 14, 74, N) + rect(25 + 18 * i, 15, 4, 70, B),
      ) + rect(19, 45, 62, 13, R),
    ),
    repeat(2, (i) => rect(20 + i * 46, 20, 14, 65, N)) +
      rect(11, 18, 78, 18, Y) +
      rect(12, 59, 76, 11, H),
    rect(10, 22, 80, 57, Y) + repeat(5, (i) => rect(17 + i * 14, 28, 6, 44, H)),
  ],
  [
    group(
      -12,
      rect(13, 36, 72, 38, G) +
        rect(15, 24, 70, 38, B) +
        rect(27, 24, 8, 38, W),
    ),
    rect(12, 27, 76, 48, G, 12) +
      rect(12, 22, 76, 41, Y, 11) +
      dot(29, 40, 6, W) +
      dot(61, 50, 4, W) +
      dot(65, 22, 10, B),
    rect(29, 19, 42, 31, G) +
      repeat(7, (i) => rect(17 + i * 10, 50, 7, 27, Y)) +
      rect(12, 39, 76, 19, G),
    group(23, handle + path("M34 47H65L76 83H22Z", Y) + rect(30, 51, 40, 9, R)),
    group(
      -20,
      handle +
        repeat(6, (i) => rect(21 + i * 10, 56, 8, 27, B)) +
        rect(17, 49, 66, 14, G),
    ),
    dot(49, 37, 28, D) +
      dot(49, 37, 22, W) +
      path("M16 37H84L75 84H26Z", B) +
      rect(14, 36, 72, 9, G) +
      dot(36, 31, 11, W) +
      dot(53, 26, 15, B),
    wheels + jar(28, B) + jar(52, Y) + rect(14, 47, 72, 27, G),
    dot(50, 50, 37, D) +
      dot(50, 47, 34, B) +
      dot(50, 34, 12, G) +
      dot(50, 34, 6, W) +
      rect(35, 61, 30, 7, W),
  ],
  [
    repeat(3, (i) => dot(50, 56 - i * 7, 30, R) + dot(50, 56 - i * 7, 19, W)) +
      rect(48, 69, 39, 10, D),
    group(
      26,
      rect(31, 12, 9, 31, N) +
        rect(60, 12, 9, 31, N) +
        rect(21, 35, 58, 33, B) +
        rect(44, 63, 12, 25, D),
    ),
    dot(50, 39, 29, Y) +
      rect(36, 57, 28, 25, N) +
      rect(33, 64, 34, 6, D) +
      star(50, 39, W),
    rect(19, 13, 62, 75, N) + rect(31, 26, 38, 50, W) + rect(33, 29, 34, 16, Y),
    rect(14, 14, 72, 72, G) +
      repeat(4, (i) => rect(20, 22 + i * 16, 59, 6, Y)) +
      rect(31, 28, 37, 44, D),
    rect(19, 11, 62, 78, N) +
      rect(27, 23, 46, 38, W) +
      repeat(3, (i) => rect(30 + i * 14, 30, 10, 23, R)),
    wheels +
      rect(10, 25, 80, 47, Y) +
      dot(37, 49, 19, D) +
      dot(37, 49, 9, B) +
      rect(65, 33, 13, 30, R),
    rect(16, 24, 68, 62, B) +
      repeat(3, (i) => rect(21 + i * 20, 14, 14, 25, D)) +
      star(50, 60, Y),
  ],
  [
    dot(50, 50, 36, Y) + dot(50, 50, 27, H) + star(50, 50, W),
    group(-23, ticket(R)),
    group(15, ticket(G)),
    group(-9, ticket(B) + dot(26, 37, 6, Y)),
    group(-25, ticket(R)) + group(12, ticket(B)),
    group(-32, ticket("#ae8cc1") + rect(30, 60, 25, 5, Y)),
    ticket(D) + star(60, 33, Y) + star(30, 29, Y),
    group(12, ticket(Y) + star(32, 31, R) + star(53, 30, R) + star(42, 18, R)),
  ],
];
for (let c = 0; c < 5; c++)
  for (let l = 1; l <= 8; l++) {
    const id = "G0" + (c + 1);
    save(id + "_I0" + l, items[c][l - 1]);
  }
// Every producer has a distinct silhouette even at the first tier.
const makers = [
  rect(31, 18, 38, 36, D, 9) +
    rect(40, 25, 20, 15, W) +
    rect(10, 35, 80, 47, "#cc4744", 9) +
    rect(8, 35, 84, 19, R) +
    rect(41, 47, 18, 17, Y) +
    group(35, rect(46, 55, 8, 24, W) + dot(50, 55, 8, W)),
  wheels +
    brick(24, 29) +
    brick(50, 40) +
    brick(43, 16) +
    path("M6 31H19L27 48H93L80 73H27L14 39H6Z", "#dc883a") +
    rect(32, 54, 47, 6, Y),
  rect(14, 10, 55, 81, G, 7) +
    rect(21, 18, 41, 61, "#a6dfbc") +
    jar(28, W) +
    rect(20, 58, 44, 6, G) +
    group(10, rect(69, 9, 6, 65, H) + path("M61 65H83L90 84H54Z", Y)) +
    dot(77, 30, 9, B) +
    dot(87, 17, 5, B),
  rect(14, 23, 72, 58, "#47528f", 14) +
    repeat(3, (i) => rect(18 + i * 25, 14, 12, 14, N)) +
    dot(50, 53, 25, B) +
    dot(50, 53, 20, D) +
    path("M54 30L33 57H47L44 73L68 46H55Z", Y),
  rect(19, 35, 62, 52, Y) +
    rect(28, 43, 44, 26, D) +
    rect(12, 65, 76, 8, R) +
    path("M10 37Q50 -17 90 37Z", "#d89638") +
    dot(50, 24, 14, W) +
    star(50, 24, R),
  rect(17, 19, 66, 65, "#c94447") +
    rect(24, 27, 52, 44, "#b5dfe1") +
    repeat(9, (i) =>
      dot(
        32 + (i % 3) * 17,
        61 - Math.floor(i / 3) * 11 + Math.sin(i) * 5,
        9,
        i % 2 ? W : Y,
      ),
    ) +
    rect(10, 13, 80, 14, R) +
    rect(12, 67, 76, 16, R) +
    dot(50, 75, 5, Y),
  rect(30, 62, 40, 24, "#df6999") +
    group(
      -22,
      rect(47, 20, 7, 40, H) +
        dot(51, 25, 16, "#ffa7bf") +
        dot(40, 32, 12, "#ffd1dc") +
        dot(62, 29, 13, "#ffb7ce"),
    ) +
    path("M7 44H93Q86 74 50 74Q14 74 7 44Z", "#ef90b6") +
    rect(7, 42, 86, 8, W),
  rect(21, 42, 58, 45, "#55accd") +
    rect(33, 51, 34, 31, D) +
    path("M39 62H61L50 85Z", Y) +
    path(
      "M23 45Q10 36 29 30Q21 21 42 17L46 5Q77 10 69 25Q90 31 75 45Z",
      "#ffdfa6",
    ) +
    rect(27, 29, 44, 6, W),
  wheels +
    rect(8, 44, 84, 29, "#e79b24") +
    rect(12, 18, 76, 29, Y, 14) +
    rect(7, 25, 86, 15, "#ba5234", 8) +
    path(
      "M15 32L25 27L35 32L45 27L55 32L65 27L75 32L85 27V34L75 39L65 34L55 39L45 34L35 39L25 34L15 39Z",
      Y,
    ) +
    rect(12, 52, 76, 8, W),
  rect(13, 24, 74, 54, "#66cebe", 13) +
    rect(20, 36, 60, 31, "#ffa35e", 9) +
    rect(9, 18, 82, 10, G) +
    dot(68, 25, 16, Y) +
    dot(68, 25, 10, W) +
    rect(43, 57, 14, 29, D) +
    rect(21, 80, 58, 9, G),
  rect(43, 36, 14, 48, H) +
    rect(20, 76, 60, 12, "#8357ab") +
    dot(48, 42, 35, "#8559ae") +
    dot(48, 42, 27, W) +
    dot(48, 42, 20, "#ae87d0") +
    dot(48, 42, 11, R) +
    path("M46 40L77 9H88L88 20L53 47Z", D),
  rect(8, 67, 84, 18, "#ed8071") +
    repeat(3, (i) =>
      rect(19 + 26 * i, i === 1 ? 13 : 35, 10, i === 1 ? 61 : 40, H, 5),
    ) +
    repeat(
      3,
      (i) =>
        '<ellipse cx="' +
        (24 + i * 26) +
        '" cy="' +
        (i === 1 ? 30 : 53) +
        '" rx="18" ry="10" fill="none" stroke="' +
        [B, R, Y][i] +
        '" stroke-width="7"/>',
    ),
];
makers.forEach((maker, c) => {
  for (let l = 1; l <= 9; l++) {
    const tier = Math.floor((l - 1) / 3),
      step = (l - 1) % 3;
    const trim = [N, "#4f997e", "#edac2a"][tier];
    const base = tier
      ? rect(9, 75, 82, 16, trim, 7) + rect(17, 79, 66, 4, W)
      : "";
    const halo =
      tier === 2 ? star(83, 25, Y) + (l === 9 ? star(16, 28, Y) : "") : "";
    const tab = step
      ? rect(8, 46, 22, 35, trim, 8) +
        dot(19, 68, 6, W) +
        (step === 2 ? dot(19, 54, 6, Y) : "")
      : "";
    const top =
      tier === 1
        ? path("M10 41V14H37L26 23L37 32H17V41Z", G)
        : tier === 2
          ? path("M32 8L43 14L50 5L57 14L68 8L64 24H36Z", "#efab2b") +
            dot(50, 17, 4, l === 9 ? "#9e51ba" : R)
          : "";
    const scale = [0.78, 0.87, 0.94, 0.78, 0.82, 0.88, 0.78, 0.83, 0.89][l - 1];
    save(
      "G" + String(c + 1).padStart(2, "0") + "_P0" + l,
      halo +
        base +
        '<g transform="translate(' +
        50 * (1 - scale) +
        " " +
        85 * (1 - scale) +
        ") scale(" +
        scale +
        ')">' +
        maker +
        "</g>" +
        top +
        tab,
    );
  }
});
for (let i = 0; i < 4; i++) {
  const hair = [W, H, N, "#ddd1b8"][i];
  save(
    "face" + i,
    (i
      ? dot(50, 48, 39, hair)
      : rect(9, 12, 23, 62, W, 12) + rect(68, 12, 23, 62, W, 12)) +
      rect(18, 26, 64, 56, i ? "#ffdab8" : W, 26) +
      (i ? path("M15 44Q16 3 50 10Q84 7 87 45L61 26L46 39L48 31Z", hair) : "") +
      dot(36, 52, 4, D) +
      dot(64, 52, 4, D) +
      dot(26, 62, 5, "#f4ac96") +
      dot(74, 62, 5, "#f4ac96") +
      path("M44 61H56Q50 73 44 61", D) +
      (i === 3 ? rect(28, 63, 44, 10, hair) : "") +
      path("M30 74L50 81L70 74V91L50 85L30 91Z", [G, R, Y, B][i]),
  );
}
save(
  "tree",
  rect(45, 49, 10, 40, H) +
    dot(48, 40, 30, G) +
    dot(34, 50, 17, G) +
    dot(64, 48, 19, G) +
    dot(42, 32, 19, L) +
    dot(24, 47, 5, Y) +
    dot(60, 35, 6, R),
);
save(
  "pine",
  rect(45, 55, 10, 35, H) +
    path("M50 10L82 77H18Z", G) +
    path("M50 21L79 65Q50 57 21 65Z", "#74ad85") +
    path("M50 10L74 53Q50 44 26 53Z", L) +
    path("M50 10L50 43L34 45Z", "#d0e7a6"),
);
save(
  "bench",
  rect(19, 45, 9, 34, D) +
    rect(71, 45, 9, 34, D) +
    repeat(3, (i) => rect(12, 24 + 14 * i, 76, 11, H)),
);
save(
  "lamp",
  rect(45, 28, 10, 60, D) +
    rect(35, 80, 30, 8, D) +
    rect(32, 18, 36, 30, Y) +
    path("M25 23L50 9L75 23", G) +
    dot(45, 33, 7, W),
);
save(
  "cloud",
  rect(6, 40, 88, 29, "#e9f5fa", 14) +
    dot(32, 44, 18, "#e9f5fa") +
    dot(54, 38, 23, "#e9f5fa") +
    dot(71, 48, 17, "#e9f5fa"),
);
for (let k = 0; k < 5; k++)
  for (let t = 0; t < 4; t++) {
    const c = t < 2 ? "#a29a8b" : [B, Y, R, G, R][k];
    let s = "";
    if (k === 0)
      s =
        repeat(3, (i) =>
          rect(27 - i * 8, 33 + i * 15, 46 + i * 16, 13, t < 2 ? H : "#e1b689"),
        ) +
        repeat(
          2,
          (i) => rect(13 + i * 68, 25, 7, 52, H) + dot(16 + i * 68, 25, 8, c),
        );
    if (k === 1)
      s =
        rect(20, 28, 60, 58, c) +
        rect(15, 23, 70, 11, D) +
        rect(30, 40, 40, 33, W) +
        path("M53 42L38 59H48L45 72L62 54H51Z", t < 2 ? N : Y);
    if (k === 2)
      s =
        rect(18, 32, 64, 56, W) +
        rect(25, 48, 50, 27, D) +
        rect(15, 72, 70, 15, c) +
        path("M10 40L20 20H80L90 40Z", c) +
        repeat(7, (i) => rect(10 + i * 11, 36, 12, 10, i % 2 ? W : c)) +
        rect(47, 9, 6, 14, H) +
        path("M52 9L69 13L52 19Z", Y);
    if (k === 3)
      s =
        rect(12, 66, 76, 17, H) +
        repeat(5, (i) => dot(21 + i * 14, 60, 12, t < 2 ? N : G));
    if (k === 4)
      s =
        repeat(
          2,
          (i) =>
            rect(14 + 58 * i, 30, 15, 57, c) +
            rect(11 + 58 * i, 75, 21, 12, Y) +
            path("M" + (8 + 58 * i) + " 34l13-23 13 23Z", B),
        ) +
        path("M22 48Q50 25 78 48V28Q50 4 22 28Z", c) +
        star(50, 26, Y);
    const gold = t < 2 ? "#e2c18c" : Y,
      teal = t < 2 ? "#80998b" : "#367d75";
    if (k === 0) {
      // Carved wood treads, brass rivets and turned lantern posts.
      s +=
        repeat(
          3,
          (i) =>
            rect(28 - i * 8, 34 + i * 15, 44 + i * 16, 3, "#f7d099", 1) +
            rect(30 - i * 8, 42 + i * 15, 40 + i * 16, 2, "#885b45", 1) +
            repeat(2, (j) =>
              dot(33 - i * 8 + j * (34 + i * 16), 39 + i * 15, 1.6, W),
            ),
        ) +
        repeat(
          2,
          (i) =>
            rect(9 + 68 * i, 70, 15, 9, teal) +
            rect(10 + 68 * i, 32, 13, 5, gold) +
            dot(16 + 68 * i, 24, 5, W) +
            path("M" + (7 + i * 68) + " 21l9-10 9 10Z", teal),
        );
      if (t < 2)
        s +=
          path("M24 71q-15-12 2-9q-2-17 8-5q13-6 1 13Z", L) + dot(28, 64, 3, R);
    }
    if (k === 1)
      s +=
        rect(15, 20, 70, 7, teal) +
        rect(24, 76, 52, 5, D) +
        repeat(4, (i) => rect(31 + 10 * i, 78, 6, 2, W)) +
        repeat(3, (i) => dot(31 + i * 10, 36, 2, [G, gold, R][i])) +
        rect(73, 46, 4, 18, H);
    if (k === 2)
      s +=
        repeat(7, (i) =>
          path(
            "M" +
              (10 + i * 11) +
              " 37l" +
              (10 - i * 1.5) +
              "-16h8l" +
              (-7 + i * 1.5) +
              " 16Z",
            i % 2 ? W : c,
          ),
        ) +
        rect(29, 49, 42, 19, B) +
        path("M30 66L45 50H52L37 66ZM54 66L69 50V57L61 66Z", "#c2e3ed") +
        rect(48, 48, 4, 21, H) +
        rect(19, 68, 62, 5, gold) +
        repeat(5, (i) => dot(26 + 12 * i, 80, 2.5, W));
    if (k === 3)
      s +=
        rect(10, 71, 80, 7, "#e7b688") +
        rect(32, 47, 36, 19, teal) +
        rect(45, 28, 10, 25, B) +
        path("M23 38Q50 70 77 38Z", B) +
        star(50, 26, gold) +
        repeat(8, (i) =>
          dot(15 + i * 10, 64 - (i % 2) * 6, 4, [W, R, Y][i % 3]),
        );
    if (k === 4)
      s +=
        repeat(
          2,
          (i) =>
            rect(17 + i * 58, 39, 8, 18, teal) +
            rect(13 + i * 58, 61, 16, 5, W) +
            dot(21 + i * 58, 11, 4, gold),
        ) +
        repeat(7, (i) =>
          dot(29 + i * 7, 41 - 8 * Math.sin((i * Math.PI) / 6), 2, W),
        );
    if (t === 0)
      s +=
        group(
          11,
          rect(16, 53, 68, 10, H, 2) +
            rect(17, 54, 66, 2, "#e1aa76", 1) +
            dot(21, 59, 1.6, D) +
            dot(78, 59, 1.6, D),
        ) +
        repeat(
          2,
          (i) =>
            dot(16 + 68 * i, 80, 10, G) +
            dot(24 + 52 * i, 83, 8, "#87b078") +
            dot(14 + 72 * i, 76, 6, L) +
            dot(21 + 58 * i, 80, 2.6, W),
        );
    if (t === 3) s += dot(9, 45, 3, Y) + dot(91, 50, 3, Y) + dot(88, 43, 2, W);
    save("site" + k + "-" + t, s);
  }
for (let i = 0; i < 3; i++)
  save(
    "flower" + i,
    repeat(
      3,
      (j) =>
        rect(26 + j * 21, 40, 6, 33, G) +
        dot(28 + j * 21, 42 + (j % 2) * 14, 14, [R, Y, B][i]) +
        dot(28 + j * 21, 42 + (j % 2) * 14, 5, W),
    ),
  );

// Extended workshop collections and rare paper charms
for (let c = 0; c < 5; c++) {
  const id = "G0" + (c + 1),
    accent = [R, H, G, B, "#a575af"][c];
  const gear = (x, y) =>
    repeat(
      8,
      (i) =>
        '<g transform="rotate(' +
        i * 45 +
        " " +
        x +
        " " +
        y +
        ')">' +
        rect(x - 5, y - 23, 10, 14, Y, 2) +
        "</g>",
    ) +
    dot(x, y, 18, Y) +
    dot(x, y, 10, D) +
    dot(x, y, 5, W);
  const rare = [
    [
      group(
        35,
        rect(43, 24, 14, 59, N) +
          rect(29, 18, 42, 18, D) +
          repeat(4, (i) => rect(39, 42 + i * 10, 22, 4, B)),
      ),
      path("M31 15H69L90 50L69 85H31L10 50Z", N) +
        dot(50, 50, 21, W) +
        dot(50, 50, 14, D),
      '<g transform="translate(-25 -25) scale(1.5)">' + gear(50, 50) + "</g>",
      gear(32, 58) + gear(67, 32),
      dot(50, 50, 37, D) + gear(50, 50) + star(50, 50, W),
    ],
    Array.from(
      { length: 5 },
      (_, i) =>
        rect(19, 22, 62, 61, H) +
        (i >= 3 ? dot(50, 38, 31, H) : "") +
        rect(24, 27, 52, 50, [R, G, B, N, D][i]) +
        (i >= 3 ? dot(50, 38, 26, [N, D][i - 3]) : "") +
        repeat(i + 1, (j) =>
          group(
            (j * 360) / (i + 1),
            path("M50 52L39 36L50 24L61 36Z", i > 1 ? Y : W),
          ),
        ) +
        dot(50, 52, 7, W) +
        (i === 4 ? star(50, 50, R) : ""),
    ),
    [
      path("M49 84Q-7 27 37 17Q51 13 50 26Q64 3 80 28Q92 51 49 84", "#ed95ab"),
      path("M34 32L25 13H75L66 32Q105 86 50 87Q-5 86 34 32", G) +
        rect(30, 30, 40, 8, Y) +
        star(50, 60, W),
      ...[0, 1, 2].map(
        (i) =>
          (i
            ? group(22, rect(47, 8, 5, 50, H)) +
              group(-22, rect(47, 8, 5, 50, H))
            : rect(38, 15, 24, 18, Y)) +
          rect(39, 30, 22, 16, D) +
          rect(18, 40, 64, 45, [B, G, "#df8fa4"][i], i * 8 + 5) +
          dot(50, 61, 15, W) +
          star(50, 61, Y) +
          (i === 2 ? dot(28, 15, 9, R) + dot(71, 15, 9, R) : ""),
      ),
    ],
    [0, 1, 2, 3, 4].map((i) =>
      i === 1
        ? path("M10 26Q50 65 90 26L90 31Q50 70 10 31Z", D) +
          dot(22, 45, 10, R) +
          dot(50, 58, 10, Y) +
          dot(78, 45, 10, G)
        : rect(36, 15, 28, 66, D) +
          rect(
            20 - i * 2,
            25,
            60 + i * 4,
            46,
            [Y, B, R, G, N][i],
            i ? 12 : 23,
          ) +
          repeat(i, (j) => rect(25 + 13 * j, 31, 4, 33, W)) +
          (i > 2 ? star(50, 49, Y) : dot(46, 43, 8, W)),
    ),
    [0, 1, 2, 3, 4].map(
      (i) =>
        (i >= 3
          ? path("M30 50L16 91L38 82L48 90L55 51L72 91L78 78L90 80L72 47Z", R)
          : "") +
        dot(50, 43, 33, [H, N, Y, B, D][i]) +
        dot(50, 43, 25, W) +
        dot(50, 43, 21, [H, B, Y, G, R][i]) +
        star(50, 43, i === 4 ? Y : W) +
        (i === 4 ? path("M30 18L25 6L41 11L50 5L60 11L75 6L70 18Z", Y) : ""),
    ),
  ][c];
  rare.forEach((art, i) => save(id + "_R0" + (i + 1), art));
  for (let i = 0; i < 7; i++) {
    const color = [accent, G, B, R, N, D, "#8565a7"][i],
      badge = [
        gear(50, 50),
        rect(33, 40, 34, 11, H) +
          rect(30, 54, 18, 10, H) +
          rect(51, 54, 18, 10, H),
        path("M50 31Q15 67 50 69Q85 67 50 31", B),
        path("M53 28L32 55H47L42 72L68 43H52Z", Y),
        star(50, 49, R),
      ][c];
    let art =
      rect(15, 33, 70, 45, color, 6) +
      rect(22, 37, 56, 31, W) +
      rect(11, 71, 78, 9, D);
    if (i < 3)
      art +=
        rect(12, 25, 76, 10, accent) +
        repeat(2, (j) => dot(26 + j * 48, 82, 7, D)) +
        repeat(i + 1, (j) => rect(21 + j * 19, 12, 14, 14, color));
    else
      art +=
        path("M9 34L50 " + (23 - (i - 3) * 5) + "L91 34Z", accent) +
        rect(10, 30, 80, 7, Y) +
        repeat(i - 2, (j) => dot(26 + j * 15, 75, 3, Y)) +
        (i >= 5 ? rect(72, 11, 9, 20, H) : "") +
        (i === 6 ? star(50, 16, Y) : "");
    save(
      id + "_I" + String(i + 9).padStart(2, "0"),
      art + '<g transform="translate(18 20) scale(.64)">' + badge + "</g>",
    );
  }
}

// Sesame drumstick, layered like the paper stickers on the board.
const drumstick =
  path("M44 56L61 43L79 65C97 59 99 82 84 82C81 97 61 94 65 78Z", "#e4d8ca") +
  path("M48 54L59 44L78 66C94 61 97 78 82 79C79 91 65 90 68 76Z", "#fffaf2") +
  path(
    "M15 18C31 0 61 8 67 29Q69 41 72 52Q75 64 59 72Q48 77 39 66C27 57 0 48 9 27Z",
    "#b96831",
  ) +
  path(
    "M16 17C35 -1 62 14 64 30Q64 45 69 54Q51 70 39 57C20 47 0 38 16 17Z",
    "#e99849",
  ) +
  path("M15 28Q24 6 49 16Q27 14 15 28", "#ffcc7a") +
  repeat(
    5,
    (i) =>
      '<ellipse cx="' +
      [23, 37, 51, 28, 48][i] +
      '" cy="' +
      [32, 24, 34, 44, 50][i] +
      '" rx="2" ry="4.4" fill="#fff3c9" transform="rotate(-24 38 35)"/>',
  );
const miniLeg =
  '<g transform="translate(24 24) scale(.52)">' + drumstick + "</g>";
const palette = [H, B, Y, "#ac81c7", G];
for (let i = 0; i < 5; i++) {
  const paint = palette[i],
    badge = i === 4 ? star(50, 18, Y) : "";
  save(
    "bonus40-" + (i + 1),
    rect(11, 24, 78, 60, D, 11) +
      rect(14, 20, 72, 55, paint, 9) +
      rect(12, 43, 76, 8, H) +
      repeat(2, (k) => rect(22 + 48 * k, 20, 7, 56, Y)) +
      rect(40, 42, 20, 19, Y) +
      dot(50, 49, 4, D) +
      badge,
  );
  save(
    "bonus41-" + (i + 1),
    rect(40, 11, 20, 15, D) +
      rect(24, 19, 52, 69, D, 10) +
      rect(28, 23, 44, 60, paint, 8) +
      repeat(i + 1, (k) => rect(32, 75 - k * 11, 36, 6, G)) +
      miniLeg +
      badge,
  );
  const coin = (x, y) =>
    dot(x, y, 15, H) + dot(x, y - 3, 14, Y) + star(x, y - 3, W);
  save(
    "bonus42-" + (i + 1),
    (i >= 3
      ? path("M28 30L22 12H78L72 30Q112 87 50 87Q-12 87 28 30", paint) +
        rect(28, 27, 44, 8, Y)
      : "") +
      repeat(i + 1, (k) =>
        coin(50 + Math.sin(k * 2.5) * 24, 53 + Math.cos(k * 2.5) * 18),
      ) +
      (i === 4 ? star(50, 22, W) : ""),
  );
  save(
    "bonus43-" + (i + 1),
    repeat(i + 1, (k) => {
      const [x, y] = [
        [[0, 0]],
        [
          [0, 26],
          [31, 2],
        ],
        [
          [0, 39],
          [43, 39],
          [19, 0],
        ],
        [
          [0, 0],
          [47, 0],
          [0, 46],
          [47, 46],
        ],
        [
          [2, 0],
          [48, 0],
          [0, 52],
          [51, 52],
          [25, 26],
        ],
      ][i][k];
      return (
        '<g transform="translate(' +
        x +
        " " +
        y +
        ") scale(" +
        [1, 0.68, 0.56, 0.52, 0.47][i] +
        ')">' +
        drumstick +
        "</g>"
      );
    }),
  );
}
save(
  "ui-lock",
  rect(23, 8, 54, 58, D, 26) +
    rect(35, 20, 30, 40, W, 14) +
    rect(12, 39, 76, 52, H, 11) +
    rect(12, 36, 76, 49, Y, 11) +
    rect(18, 40, 64, 7, W) +
    dot(50, 59, 9, D) +
    rect(46, 60, 8, 16, D),
);
save(
  "ui-coins",
  repeat(
    3,
    (k) =>
      dot(59, 65 - 16 * k, 24, H) +
      dot(59, 61 - 16 * k, 24, Y) +
      dot(59, 61 - 16 * k, 17, "#e7a340"),
  ) +
    dot(34, 58, 26, H) +
    dot(34, 55, 26, Y) +
    star(34, 55, W),
);
save(
  "ui-task",
  group(
    9,
    rect(18, 14, 64, 76, H) +
      rect(23, 20, 54, 62, W) +
      rect(35, 10, 30, 16, G) +
      repeat(
        3,
        (i) => dot(34, 39 + i * 16, 5, R) + rect(44, 36 + i * 16, 25, 6, B),
      ),
  ) + star(79, 69, Y),
);
save(
  "ui-settings",
  repeat(8, (i) => group(45 * i, rect(41, 9, 18, 22, G))) +
    dot(50, 50, 32, G) +
    dot(50, 50, 23, W) +
    dot(50, 50, 15, Y) +
    dot(50, 50, 8, H),
);
save(
  "ui-bag",
  rect(34, 9, 32, 26, H, 10) +
    rect(40, 15, 20, 17, W) +
    rect(13, 39, 74, 42, H, 9) +
    rect(19, 22, 62, 66, "#da9257", 16) +
    rect(18, 21, 64, 31, Y, 12) +
    rect(27, 60, 46, 21, G) +
    rect(42, 44, 16, 13, H) +
    star(50, 32, W),
);
save(
  "ui-map",
  path("M10 25L36 13V77L10 88Z", L) +
    path("M36 13L63 24V88L36 77Z", W) +
    path("M63 24L90 12V76L63 88Z", B) +
    repeat(6, (i) => dot(21 + i * 9, 60 + Math.sin(i) * 6, 3, H)) +
    rect(59, 12, 5, 46, D) +
    path("M64 12L91 24L64 34Z", R),
);
save(
  "ui-book",
  group(
    -12,
    rect(17, 16, 66, 72, H) +
      rect(20, 17, 60, 66, W) +
      rect(17, 12, 66, 64, G) +
      rect(24, 12, 7, 64, L) +
      dot(55, 43, 20, W) +
      star(55, 43, Y) +
      rect(63, 65, 9, 25, R),
  ),
);
save(
  "ui-merge",
  rect(10, 10, 80, 80, G, 15) +
    repeat(9, (i) =>
      rect(
        16 + 24 * (i % 3),
        16 + 24 * Math.floor(i / 3),
        20,
        20,
        [W, Y, W, B, W, B, W, Y, W][i],
      ),
    ) +
    star(50, 50, R),
);
save(
  "ui-gem",
  path("M8 36L26 14H74L92 36L50 88Z", "#7661ad") +
    path("M8 36L26 14H74L92 36Z", "#e1bafa") +
    path("M30 36L50 14L70 36L50 88Z", "#ae8ddd") +
    star(29, 31, W),
);
import { readFileSync } from "node:fs";
const rides = JSON.parse(readFileSync("data/rides.json", "utf8"));
const stroke = (d, c, w) =>
  '<path d="' +
  d +
  '" stroke="' +
  c +
  '" stroke-width="' +
  w +
  '" stroke-linejoin="round" stroke-linecap="round" fill="none"/>';
rides.forEach(([, name, c], i) => {
  const accent = i < 9 ? G : "#725884";
  const roof =
    path("M8 40L50 13L92 40Z", c) +
    path("M32 40L50 13L68 40Z", W) +
    repeat(7, (k) => dot(14 + 12 * k, 40, 6, k % 2 ? W : c)) +
    star(50, 12, Y);
  const base = rect(9, 82, 82, 9, accent) + rect(14, 77, 72, 7, Y);
  const train = repeat(
    3,
    (k) =>
      rect(10 + 27 * k, 52 - k * 4, 25, 22, k === 1 ? accent : c) +
      dot(16 + 27 * k, 74 - k * 4, 5, D) +
      dot(29 + 27 * k, 74 - k * 4, 5, D) +
      rect(14 + 27 * k, 43 - k * 4, 17, 14, B),
  );
  const art = [
    stroke("M27 84L50 38L74 84", accent, 6) +
      dot(50, 42, 34, c) +
      dot(50, 42, 31, W) +
      repeat(
        8,
        (k) =>
          '<g transform="rotate(' +
          45 * k +
          ' 50 42)">' +
          rect(49, 9, 2, 33, Y) +
          rect(42, 6, 16, 13, k % 2 ? accent : c) +
          rect(45, 7, 10, 5, W) +
          "</g>",
      ) +
      dot(50, 42, 10, c) +
      star(50, 42, Y),
    rect(47, 18, 6, 56, accent) +
      dot(50, 19, 12, c) +
      path("M50 10Q49 1 63 6L52 14Z", G) +
      repeat(
        3,
        (k) =>
          '<g transform="translate(' +
          [9, 54, 31][k] +
          " " +
          [30, 30, 51][k] +
          ')">' +
          dot(31, 10, 10, c) +
          dot(31, 10, 5, W) +
          path("M0 0H32Q30 30 16 28Q2 29 0 0", k === 2 ? accent : c) +
          rect(0, 0, 31, 5, W) +
          star(16, 14, Y) +
          "</g>",
      ),
    stroke("M20 82L49 14L80 82", accent, 6) +
      group(
        -20,
        stroke("M20 60L50 15L80 60", H, 3) +
          path("M10 47Q50 72 90 47Q51 111 10 47Z", c) +
          repeat(5, (k) => dot(28 + k * 11, 63, 3, W)),
      ) +
      star(50, 15, Y),
    repeat(
      3,
      (k) =>
        rect(23 + 25 * k, 39, 4, 40, H) +
        dot(25 + 25 * k, 60, 10, k === 1 ? accent : c) +
        rect(27 + 25 * k, 48, 9, 14, Y),
    ) + roof,
    repeat(
      2,
      (k) =>
        rect(23 + 36 * k, 17, 18, 64, accent) +
        rect(28 + 36 * k, 21, 6, 57, W) +
        rect(16 + 36 * k, 30 + 25 * k, 32, 16, c) +
        dot(32 + 36 * k, 17, 10, c) +
        star(32 + 36 * k, 17, Y),
    ),
    dot(50, 36, 31, c) +
      path("M50 5Q18 27 45 64H55Q82 27 50 5Z", W) +
      rect(38, 63, 24, 15, H) +
      star(50, 34, Y),
    train +
      rect(69, 20, 11, 18, c) +
      dot(80, 13, 7, W) +
      rect(61, 33, 28, 6, Y),
    repeat(
      4,
      (k) =>
        stroke("M" + (24 + k * 17) + " 40l-10 26", H, 2) +
        rect(7 + 17 * k, 63, 17, 11, k % 2 ? c : accent),
    ) + roof,
    stroke("M20 50V24H75V47", accent, 5) +
      path("M16 64L33 37H63L85 64Z", B) +
      rect(11, 53, 78, 21, c) +
      dot(27, 72, 9, D) +
      dot(73, 72, 9, D) +
      star(50, 52, Y),
  ][i % 9];
  const emblem =
    dot(0, 0, 12, W) +
    dot(0, 0, 10, c) +
    (i === 0
      ? path("M-7 -5L7 -5L0 9Z", "#fa8122")
      : i === 1
        ? dot(-3, 1, 6, G) + dot(3, 1, 6, G)
        : star(0, 0, Y)) +
    path("M0 -5Q-2 -16 8 -13Q7 -5 0 -5Z", G);
  for (let t = 0; t < 4; t++)
    save(
      "site" + (i + 5) + "-" + t,
      base +
        art +
        '<g transform="translate(79 68)">' +
        emblem +
        "</g>" +
        (t < 2
          ? group(
              -12,
              rect(14, 53, 72, 13, H) +
                repeat(5, (k) => rect(18 + k * 14, 54, 6, 10, Y)),
            )
          : star(82, 19, Y)),
    );
});
for (let c = 5; c <= 11; c++) {
  const id = "G" + String(c + 1).padStart(2, "0"),
    paint = [R, "#ea92b3", B, H, G, "#a987bf", "#5fafa7"][c - 5];
  const mark = [
    repeat(5, (k) => dot(27 + 11 * k, 30 + 6 * (k % 2), 11, k % 2 ? W : Y)) +
      path("M18 40H82L70 81H30Z", R) +
      repeat(3, (k) => rect(31 + 15 * k, 42, 6, 36, W)),
    rect(47, 40, 6, 49, H) + dot(50, 36, 27, paint) + dot(38, 26, 9, W),
    path("M26 40H74L50 89Z", Y) + dot(50, 37, 25, paint) + dot(46, 17, 9, R),
    group(
      -35,
      rect(11, 27, 78, 49, Y, 22) +
        rect(8, 41, 84, 18, R, 9) +
        stroke("M18 49q8-12 16 0t16 0t16 0t16 0", W, 4),
    ),
    rect(56, 9, 6, 40, R) +
      path("M21 29H79L70 85H30Z", paint) +
      rect(17, 26, 66, 9, B) +
      dot(51, 55, 15, Y),
    dot(50, 50, 38, R) +
      dot(50, 50, 29, W) +
      dot(50, 50, 20, R) +
      dot(50, 50, 9, Y),
    dot(50, 50, 36, G) +
      dot(50, 50, 26, W) +
      rect(45, 16, 10, 68, R) +
      star(50, 19, Y),
  ][c - 5];
  const badge = '<g transform="translate(25 25) scale(.5)">' + mark + "</g>";
  for (const kind of ["I", "R"])
    for (let n = 1; n <= (kind === "I" ? 15 : 5); n++) {
      const panel = [L, B, Y, R, G, N, "#ab87bd", H][(n - 1) % 8];
      const body =
        rect(17, 33, 66, 48, panel, 9) + rect(12, 74, 76, 10, D) + badge;
      const can =
        path("M9 36L21 14H79L91 36Z", paint) +
        repeat(7, (k) => rect(10 + 11 * k, 31, 11, 11, k % 2 ? W : paint));
      const art =
        kind === "R"
          ? rect(21, 25, 58, 58, panel, 13) +
            rect(28, 16, 44, 15, paint) +
            star(49, 53, Y) +
            repeat(n, (k) => dot(31 + k * 9, 74, 3, W))
          : n <= 4
            ? mark + repeat(n - 1, (k) => star(18 + k * 26, 18, Y))
            : body +
              (n >= 9 ? can : rect(12, 24, 76, 12, paint)) +
              (n >= 13 ? star(50, 15, Y) : "") +
              repeat(1 + ((n - 5) % 4), (k) => dot(26 + 16 * k, 80, 4, Y));
      save(id + "_" + kind + String(n).padStart(2, "0"), art);
    }
}
save(
  "welcome-gate",
  repeat(
    2,
    (i) =>
      '<g transform="translate(' +
      i * 65 +
      ' 0)">' +
      rect(10, 43, 15, 44, "#dd9472") +
      rect(8, 77, 19, 9, G) +
      rect(13, 54, 9, 17, W) +
      rect(13, 55, 6, 12, B) +
      path("M6 44L17 18L29 44Z", R) +
      rect(6, 42, 23, 6, Y) +
      dot(17, 19, 4, Y) +
      "</g>",
  ) +
    path("M19 55V37Q50 10 81 37V55Q50 36 19 55Z", G) +
    path("M21 47V35Q50 14 79 35V47Q50 29 21 47Z", W) +
    '<text x="50" y="40" text-anchor="middle" font-family="Arial,sans-serif" font-weight="900" font-size="12" fill="#347567">MOJO</text>' +
    repeat(7, (i) =>
      dot(26 + i * 8, 49 - 6 * Math.sin((i * Math.PI) / 6), 1.6, Y),
    ) +
    repeat(
      2,
      (i) =>
        '<g transform="translate(' +
        i * 63 +
        ' 0)">' +
        dot(13, 81, 7, L) +
        dot(22, 82, 6, G) +
        dot(16, 78, 3, Y) +
        "</g>",
    ),
);
