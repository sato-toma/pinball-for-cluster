const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const dist = path.resolve(__dirname, "../GentleBreezeProject/Assets/TheSkirtInTheWind/Script/dist");

function run(name, api) {
  vm.runInNewContext(readFileSync(path.join(dist, `${name}.js`), "utf8"), { $: api });
}

for (const [name, expected] of [
  ["ProbeBoth", ["item-transform/v1", "damage"]],
  ["ProbeDamage", ["damage"]],
  ["ProbeTransform", ["item-transform/v1"]],
]) {
  test(`${name} sends only its configured messages`, () => {
    let interact;
    const messages = [];
    const position = { x: 1, y: 2, z: 3 };
    const rotation = { x: 0, y: 0, z: 0, w: 1 };
    const api = {
      onInteract: (callback) => { interact = callback; },
      worldItemReference: (id) => {
        assert.equal(id, "receiver");
        return { exists: () => true, send: (type, arg) => messages.push({ type, arg }) };
      },
      getPosition: () => position,
      getRotation: () => rotation,
      log: () => {},
    };
    run(name, api);
    interact();
    assert.deepEqual(messages.map((message) => message.type), expected);
    const transform = messages.find((message) => message.type === "item-transform/v1");
    if (transform) {
      assert.equal(transform.arg.position, position);
      assert.equal(transform.arg.rotation, rotation);
    }
    const damage = messages.find((message) => message.type === "damage");
    if (damage) assert.equal(damage.arg, 1);
  });
}

test("built scripts register callbacks at the script root", () => {
  for (const [name, callback] of [
    ["ProbeBoth", "onInteract"],
    ["ProbeDamage", "onInteract"],
    ["ProbeTransform", "onInteract"],
    ["ProbeReceiver", "onReceive"],
  ]) {
    const source = readFileSync(path.join(dist, `${name}.js`), "utf8");
    assert.match(source, new RegExp(`^\\$\\.${callback}\\(`, "m"), name);
  }
});

test("sender logs a missing receiver and sends nothing", () => {
  let interact;
  const logs = [];
  run("ProbeBoth", {
    onInteract: (callback) => { interact = callback; },
    worldItemReference: () => ({ exists: () => false }),
    log: (message) => logs.push(message),
  });
  interact();
  assert.match(logs[0], /unavailable/);
});

test("receiver distinguishes valid damage, invalid damage and transform", () => {
  let receive;
  let options;
  const logs = [];
  run("ProbeReceiver", {
    onReceive: (callback, value) => { receive = callback; options = value; },
    log: (message) => logs.push(message),
  });
  assert.equal(options.item, true);
  assert.equal(options.player, true);
  const sender = { type: "item", id: "sender-1" };
  receive("damage", 1, sender);
  receive("damage", NaN, sender);
  receive("item-transform/v1", { position: { x: 1 }, rotation: { w: 1 } }, sender);
  receive("other", 1, sender);
  assert.equal(logs.length, 3);
  assert.match(logs[0], /damage: 1; sender: item sender-1/);
  assert.match(logs[1], /Ignored damage/);
  assert.match(logs[2], /item-transform\/v1/);
});
