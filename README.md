# ValeFreeDrive

A cinematic 3D free-drive game for the browser. Take a sunset run along a winding coastal highway, weave through traffic, and see how far the road takes you.

## Run locally

The game uses Three.js as an ES module from jsDelivr, so an internet connection is needed when the page loads. Serve this folder over HTTP (opening `index.html` directly may block module loading):

```powershell
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Controls

- **W / ↑** accelerate
- **S / ↓** brake
- **A / ←** steer left
- **D / →** steer right
- **C** or the camera button: change camera view
- **Esc**: pause or resume
- Touch controls are available on phones and tablets.

Your best distance is saved in this browser on this device.
