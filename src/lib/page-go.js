// Navigate with the page transition from code (links get it automatically). PageTransition listens for this event
// and takes over; if it doesn't, push straight away.
export const GO = "page:go";
export const go = (router, href) => {
  if (window.dispatchEvent(new CustomEvent(GO, { detail: href, cancelable: true }))) router.push(href);
};
