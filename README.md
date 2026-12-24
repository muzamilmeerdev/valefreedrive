# ValeFreeDrive — by Muzamil Ahmad Mir

[Play ValeFreeDrive](https://valefreedrive-abc.vercel.app/) · [About Muzamil Ahmad Mir](https://valefreedrive-abc.vercel.app/about.html) · [GitHub source](https://github.com/muzamilmeerdev/valefreedrive)

ValeFreeDrive is a free, browser-based 3D supercar driving game created by **Muzamil Ahmad Mir**. Pick a car, head onto a winding coastal highway, and drive at your own pace.

## About Muzamil Ahmad Mir

Muzamil Ahmad Mir creates and shares web, app, AI, and game projects on GitHub. The featured project here is ValeFreeDrive, a browser driving game built with JavaScript and Three.js.

## Game features

- Ten selectable cars, including Lamborghini, Ferrari, McLaren, Maserati, Porsche, and Bentley models
- A 3D coastal highway with curves, roadside scenery, sunset lighting, and traffic
- Three camera views
- Walk up to the selected car, enter or exit it, and start its engine
- The Revuelto garage choice loads the supplied Lamborghini Revuelto GLB model
- Keyboard, arrow-key, and mobile touch controls
- Saved car choice and best driving distance in the browser
- Responsive garage and driving interface

## Technology

- HTML and CSS for the pages and interface
- JavaScript for game logic
- Three.js for 3D rendering (loaded from jsDelivr)
- Three.js uses the WebGL 2 renderer in this browser build
- GLTFLoader for the Revuelto model

## Revuelto model file

The Revuelto preview uses `models/free_lamborghini_revuelto.glb`. Its Sketchfab page text supplied with this project says the model may be used in personal and commercial projects, attribution is appreciated, and the model may not be sold by itself. The pasted license also restricts making the asset available as a standalone file. Because a public browser game serves its 3D assets to visitors, confirm the model's license permits that delivery before publishing this asset to GitHub or Vercel.

## Public GitHub projects

These 23 repositories are part of Muzamil Ahmad Mir's public project portfolio:

1. [bandipora.com](https://github.com/muzamilmeerdev/bandipora.com)
2. [chat-bot](https://github.com/muzamilmeerdev/chat-bot)
3. [muzamil-meer-dev](https://github.com/muzamilmeerdev/muzamil-meer-dev)
4. [wellcome](https://github.com/muzamilmeerdev/wellcome)
5. [My-Cricket-App](https://github.com/muzamilmeerdev/My-Cricket-App)
6. [DailySpend](https://github.com/muzamilmeerdev/DailySpend)
7. [e-commerce](https://github.com/muzamilmeerdev/e-commerce)
8. [UPI-QR-Generator](https://github.com/muzamilmeerdev/UPI-QR-Generator)
9. [AWAN-FOOD-CAFE](https://github.com/muzamilmeerdev/AWAN-FOOD-CAFE)
10. [wikipedia](https://github.com/muzamilmeerdev/wikipedia)
11. [geo-location](https://github.com/muzamilmeerdev/geo-location)
12. [my-resume](https://github.com/muzamilmeerdev/my-resume)
13. [ProfileHunt](https://github.com/muzamilmeerdev/ProfileHunt)
14. [weather-app](https://github.com/muzamilmeerdev/weather-app)
15. [my3dsnake](https://github.com/muzamilmeerdev/my3dsnake)
16. [ModernLogin](https://github.com/muzamilmeerdev/ModernLogin)
17. [3D-cafe-website](https://github.com/muzamilmeerdev/3D-cafe-website)
18. [wellcom-mir-s-cafe](https://github.com/muzamilmeerdev/wellcom-mir-s-cafe)
19. [AI_Exam_Proctoring](https://github.com/muzamilmeerdev/AI_Exam_Proctoring)
20. [my-netflix-clone](https://github.com/muzamilmeerdev/my-netflix-clone)
21. [AI_Face_Movement](https://github.com/muzamilmeerdev/AI_Face_Movement)
22. [ValeFreeDrive](https://github.com/muzamilmeerdev/valefreedrive)
23. [ChatGpt](https://github.com/muzamilmeerdev/ChatGpt)

## Run locally

An internet connection is needed to load Three.js. From this folder, start a local web server:

```powershell
python -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000) in your browser.

## Controls

| Action | Controls |
| --- | --- |
| Accelerate | `W` or `↑` |
| Brake | `S` or `↓` |
| Steer | `A` / `D` or `←` / `→` |
| Change camera | `C` or the camera button |
| Pause or resume | `Esc` |
| Pick a car | Click a garage card or use `←` / `→` before starting |
| Walk | `W` / `A` / `S` / `D` or arrow keys, after starting |
| Enter or exit car | `F` (stop before exiting) |
| Start or stop engine | `E` |

## Project links

- Live game: https://valefreedrive-abc.vercel.app/
- Creator profile: https://valefreedrive-abc.vercel.app/about.html
- GitHub repository: https://github.com/muzamilmeerdev/valefreedrive
