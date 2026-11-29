const bounceSpeed = 8;
const playerCooldown = 0.5;

const playerLastHitTime = new Map<string, number>();
let elapsedTime = 0;

$.onPhysicsUpdate((deltaTime) => {
  elapsedTime += deltaTime;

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

  const bumperPosition = $.getPosition();
  const bounceDirection = new Vector3(
    playerPosition.x - bumperPosition.x,
    playerPosition.y - bumperPosition.y,
    0,
  );
  if (bounceDirection.lengthSq() < 1e-6) {
    bounceDirection.set(0, 1, 0);
  } else {
    bounceDirection.normalize();
  }

  player.addVelocity(bounceDirection.multiplyScalar(bounceSpeed));
  playerLastHitTime.set(player.id, elapsedTime);
  $.log(`Prototype bumper bounced player ${player.id}.`);
});
