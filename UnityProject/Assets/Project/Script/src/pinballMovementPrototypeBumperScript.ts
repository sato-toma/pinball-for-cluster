const bounceSpeed = 10;
const playerCooldown = 0.45;

const playerLastHitTime = new Map<string, number>();
const rotors: { node: SubNode; angle: number; speed: number }[] = [
  { node: $.subNode("BottomRotorPivot"), angle: 0, speed: 165 },
  { node: $.subNode("WestRotorPivot"), angle: 0, speed: -95 },
  { node: $.subNode("EastRotorPivot"), angle: 0, speed: 125 },
  { node: $.subNode("RearRotorPivot"), angle: 0, speed: -75 },
];
let elapsedTime = 0;

$.onPhysicsUpdate((deltaTime) => {
  elapsedTime += deltaTime;

  for (const rotor of rotors) {
    rotor.angle = (rotor.angle + rotor.speed * deltaTime) % 360;
    rotor.node.setRotation(
      new Quaternion().setFromEulerAngles(0, rotor.angle, 0),
    );
  }

  for (const [playerId, lastHitTime] of playerLastHitTime) {
    if (elapsedTime - lastHitTime >= playerCooldown) {
      playerLastHitTime.delete(playerId);
    }
  }
});

$.onCollide((collision) => {
  const player = collision.handle;
  if (player?.type !== "player") {
    return;
  }

  const lastHitTime = playerLastHitTime.get(player.id);
  if (lastHitTime !== undefined && elapsedTime - lastHitTime < playerCooldown) {
    return;
  }

  const playerPosition = player.getPosition();
  if (!playerPosition) {
    $.log(`Prototype bumper could not read player ${player.id}'s position.`);
    return;
  }

  const contactPoint = collision.collidePoints[0]?.hit.point;
  const machinePosition = $.getPosition();
  const bounceDirection = contactPoint
    ? new Vector3(
        playerPosition.x - contactPoint.x,
        playerPosition.y - contactPoint.y,
        playerPosition.z - contactPoint.z,
      )
    : new Vector3(
        playerPosition.x - machinePosition.x,
        playerPosition.y - machinePosition.y,
        playerPosition.z - machinePosition.z,
      );
  if (bounceDirection.lengthSq() < 1e-6) {
    bounceDirection.set(0, 1, 0);
  }

  bounceDirection.y = Math.max(bounceDirection.y, 0) + 0.6;
  player.addVelocity(bounceDirection.normalize().multiplyScalar(bounceSpeed));
  playerLastHitTime.set(player.id, elapsedTime);
});
