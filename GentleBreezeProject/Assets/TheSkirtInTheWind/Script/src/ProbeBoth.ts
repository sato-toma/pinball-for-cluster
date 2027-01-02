import { sendProbe } from "./probeSender";

$.onInteract(() => {
  sendProbe(true, true);
});
