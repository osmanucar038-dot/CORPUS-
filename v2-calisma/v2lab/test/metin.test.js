import test from "node:test";
import assert from "node:assert/strict";
import { metinBirlestir as m } from "../v2/js/birles.js";
test("dokunulmayan alan kayıttaki hali alır", () => assert.equal(m("eski", "eski", "öteki"), "öteki"));
test("yalnız ben değiştirdiysem benimki", () => assert.equal(m("eski", "benim", "eski"), "benim"));
test("ikisi de değiştiyse ikisi de kalır", () => { assert.equal(m("eski", "benim", "öteki"), "öteki\nbenim"); assert.equal(m("", "benim", "öteki", "ifthen"), "öteki · benim") });
test("aynı yazı ya da içeren yazı ikilenmez", () => { assert.equal(m("", "aynı", "aynı"), "aynı"); assert.equal(m("", "öteki ve benim", "öteki"), "öteki ve benim") });
test("olmayan alan boş sayılır", () => { assert.equal(m(undefined, "benim", undefined), "benim"); assert.equal(m(undefined, "", "öteki"), "öteki") });
