// "Our process" stages.
export const processSection = {
  eyebrow: "Our process",
  heading: "A method, not a mystery.",
  intro: "Six stages, from the first conversation to launch day.",
};

// `theme` picks the stage colour (ink | cream | sand | orange). `art` names the line illustration in ProcessArt.jsx (an optional `image` path also works).
export const processSteps = [
  { n: "01", title: "Discover", text: "Understanding the client's business, audience and objectives.", art: "discover", theme: "ink" },
  { n: "02", title: "Define", text: "Establishing the direction, structure and functionality.", art: "define", theme: "cream" },
  { n: "03", title: "Design", text: "Creating the visual identity and user experience.", art: "design", theme: "orange" },
  { n: "04", title: "Develop", text: "Turning the design into a functional digital product.", art: "develop", theme: "ink" },
  { n: "05", title: "Refine", text: "Testing, optimising and improving the experience.", art: "refine", theme: "sand" },
  { n: "06", title: "Deliver", text: "Launching the finished product.", art: "deliver", theme: "orange" },
];
