import test from "tape";

import { toGsm7 } from "../lib/gsm7.ts";

test("toGsm7 leaves GSM-7 text unchanged", (t) => {
  const texts = [
    "@scott says:\n\n@all where are you? I'm at 10,400' [hut] ~5pm",
    "Hi @scott_1, here is your info:\r\n\r\nPhone: +13035550100",
    "é ñ ü à Ç € {} \\ |",
    "",
  ];
  texts.forEach((text) => t.equal(toGsm7(text), text));
  t.end();
});

test("toGsm7 converts to the closest equivalent", (t) => {
  const cases = [
    ["Paweł Zaborski", "Pawel Zaborski"],
    ["Łukasz Żółć", "Lukasz Zolc"],
    ["I’m “here”", `I'm "here"`],
    ["wait… what – no — ok", "wait... what - no - ok"],
    ["a\u00a0b\tc`d", "a b c'd"],
    ["zero\u200bwidth", "zerowidth"],
    ["cafe\u0301 garçon", "café garcon"],
    ["20°F → 1½ miles", "20 degF -> 1 1/2 miles"],
  ];
  cases.forEach(([from, to]) => t.equal(toGsm7(from!), to));
  t.end();
});

test("toGsm7 replaces anything else with a single question mark", (t) => {
  const cases = [
    ["nice 👍", "nice ?"],
    ["👍🏽", "?"],
    ["👨‍👩‍👧‍👦", "?"],
    ["🇵🇱", "?"],
    ["❤️", "?"],
    ["你好", "??"],
  ];
  cases.forEach(([from, to]) => t.equal(toGsm7(from!), to));
  t.end();
});
