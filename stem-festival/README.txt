STEM FESTIVAL AR HOLOGRAMS (version 3, 20 cards)

FILES
  index.html   the AR web app students open on their phones
  anatomy.js   the 10 anatomy holograms (heart, brain, eye ...)
  air-canvas.html  draw in the air with your finger (webcam or phone front camera)
  mediapipe/   the hand-tracking engine for Air Canvas (keep it; ~24 MB)
  cards.html   printable cards (open, then Print to A4, one card per page)
  markers/     card images (.png) and their tracking files (.patt)
  assets/      the school crest
  assets/founders/  put the founders' photos here (see the note inside)
  data/        camera calibration file (keep it, the app needs it)

HOST IT (camera needs HTTPS)
  GitHub Pages: make a new repo, upload everything in this folder, then
  Settings > Pages > Deploy from branch (main, root). Open the link it gives you.
  Firebase works too:  firebase init hosting  then  firebase deploy

TEST
  1. Open cards.html on your laptop (or print it).
  2. Open the hosted index.html link on your phone and allow the camera.
  3. Point the phone at a card. The hologram rises out of the card.
  A card displayed on another phone or laptop screen also works (turn the brightness up).

TIPS
  Print the cards on plain matte paper. Glossy paper reflects the hall lights.
  Keep the whole black square in view, and hold the phone 30 to 60 cm away.

ANATOMY CARDS
  The organs open and close by themselves. Tap the phone screen to hold one open
  (tap again to let it close).

AIR CANVAS (air-canvas.html)
  Best on a laptop with a webcam, or a phone propped up on its front camera.
  One finger up = draw.  Two fingers up = move without drawing; hold over a colour
  or brush size to pick it.  Open hand held still = clear.  Fist = rest.
  Two people can draw at once (one hand each). "Save picture" makes a photo with
  the drawing and the festival badge. There is also a link to it at the top
  right of the AR app.
