export const names = [
  "空地",
  "胡蘿蔔種子",
  "發芽種子",
  "雙葉幼苗",
  "胡蘿蔔苗",
  "迷你胡蘿蔔",
  "成長胡蘿蔔",
  "胡蘿蔔寶寶",
  "兔兔種子籃",
  "磚牆",
];
export const tutorial = ["第一片嫩葉", "快長大吧", "你好，小胡蘿蔔"];
export const rewards = [0, 0, 0, 10, 20, 30, 60, 100];
export const wall = -9,
  basket = 8;
export const distance = (a: number, b = 31) =>
  Math.abs((a % 7) - (b % 7)) + Math.abs(Math.floor(a / 7) - Math.floor(b / 7));
export const sealed = Array.from(
  { length: 63 },
  (_, i) =>
    -1 -
    ((i * 17 + Math.floor(i / 7)) % Math.min(5, Math.max(2, distance(i) - 1))),
);
