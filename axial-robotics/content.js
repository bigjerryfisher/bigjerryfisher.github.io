/* =====================================================
   AXIAL ROBOTICS: EDIT HERE
   Change the words between the "quotes", save, publish.
   Keep every comma and quote mark where it is.
   ===================================================== */
const SITE = {

  /* How clients reach you. Used everywhere on the site. */
  whatsapp: "233557260908",              // country code first, no + and no spaces
  whatsappShown: "+233 55 726 0908",
  email: "tettehjeremiah@ymail.com",
  linkedin: "https://www.linkedin.com/company/axial-robotics",

  /* The colours the big A travels through after the logo's own white and cyan.
     Order taken from the Axial rebrand video. Delete a line to skip a colour,
     or empty the list to keep the A in logo colours only. */
  colours: [
    { body: "#12B886", accent: "#19D39A", eyes: "#FFFFFF" },   // emerald
    { body: "#2F74F5", accent: "#4D8DFF", eyes: "#FFFFFF" },   // royal blue
    { body: "#F47A16", accent: "#FF922B", eyes: "#FFFFFF" },   // orange
    { body: "#7B46E8", accent: "#A375FF", eyes: "#FFFFFF" }    // purple
  ],

  /* What you sell. "icon" can be: cube, flask, arm, eye, chip, page. */
  services: [
    { name: "Prototype development", icon: "cube",
      text: "Bring an idea or a sketch. We design it, wire it, program it and test it." },
    { name: "Research and development", icon: "flask",
      text: "Simulations, test rigs and experiments for your study or your product." },
    { name: "Robotics and control", icon: "arm",
      text: "Rovers, balancing rigs and motor control, tested in simulation and then on real hardware." },
    { name: "Computer vision and AI", icon: "eye",
      text: "Cameras that detect, count and track, running on a laptop or a Raspberry Pi." },
    { name: "Embedded and IoT", icon: "chip",
      text: "Sensors, microcontrollers and circuits that measure, decide and report back." },
    { name: "Project documentation", icon: "page",
      text: "Reports, manuals and technical write-ups, prepared from the material you give us." }
  ],

  /* Tools shown in the strip under the top section. */
  tools: ["MATLAB", "Python", "Raspberry Pi", "Arduino", "ESP32", "CoppeliaSim"],

  /* Prototypes. While this is empty the section and its menu link stay hidden. With one, it fills the whole width. With more, they form a grid. To add one, copy a { ... } block
     and put its picture in the img folder. Leave client names out.
     "note" can be "". "focus" is optional: it picks which part of the picture stays in view.
     "points", "photo2", "small2" and "alt2" are optional extras for the full-width layout. */
  prototypes: [],
  /* Example to copy between the [ ] above:
    { title: "Name of the prototype", kind: "Robotics and control",
      text: "One line about what it does.", note: "",
      photo: "img/name-960.webp", small: "img/name-480.webp", size: 960,
      alt: "What the picture shows" }
  */

  /* Research cards. While this is empty the section and its menu link stay hidden.
     To add a study, use the same kind of block as for prototypes. */
  research: [],

  /* The team. To show a face, put a square picture in the img folder
     and write its name in "photo", for example "img/judith.webp".
     "about" is the short highlight under the name. */
  team: [
    { name: "Jeremiah Fiifi Tetteh", role: "Founder & CEO", photo: "",
      about: "Telecommunications and electronics engineer. Computer vision engineer, certified by MathWorks." },
    { name: "Caleb Evans Larbi", role: "Computer Engineer", photo: "",
      about: "Proficient in computer vision, electronics and MATLAB." },
    { name: "Judith Afrah Bioh", role: "Electronic Engineer", photo: "",
      about: "Strong in electronics, circuit design and simulation." },
    { name: "Clinton", role: "Computer Engineer", photo: "",
      about: "Proficient in software development." }
  ]
};
