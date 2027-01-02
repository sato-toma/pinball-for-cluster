import { sendProbe } from "./probeSender";

$.onInteract(() => {
  sendProbe(false, true);
});
