# craftedbyv

Source for [craftedbyv.com](https://craftedbyv.com): AR, games and 3D by Trishen.

Plain HTML, CSS and JavaScript with no build step. Open `index.html`, or serve the folder:

```bash
python3 -m http.server
```

## Layout

- `index.html`: the whole site, one page
- `css/site.css`: all styles; colours are the variables at the top
- `js/site.js`: builds the moving row at the top from the project cards, and plays each preview video only while it's on screen
- `media/`: preview clips (360×640 MP4), their poster frames, and the link-preview image (`og.jpg`)

## Adding a project

Copy one `<article class="card">` block in `index.html`, add `media/<name>.mp4` and `media/<name>.jpg`
(9:16, about 10 seconds, no sound, under 400 KB), and set the badge to Snapchat or Web.
It joins the moving row at the top by itself. Cards with the `more` class stay behind "Show all".
For a private repo, use the "Request code" mail link instead of a Code link.
