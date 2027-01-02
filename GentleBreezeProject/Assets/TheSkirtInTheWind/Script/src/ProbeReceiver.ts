$.onReceive((messageType, arg, sender) => {
  if (messageType === "damage") {
    if (typeof arg !== "number" || !Number.isFinite(arg)) {
      $.log("Ignored damage with a non-finite numeric payload.");
      return;
    }
    $.log(`Received damage: ${arg}; sender: ${sender.type} ${sender.id}`);
  } else if (messageType === "item-transform/v1") {
    $.log(`Received item-transform/v1: ${JSON.stringify(arg)}; sender: ${sender.type} ${sender.id}`);
  }
}, { item: true, player: true });
