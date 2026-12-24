# A Christmas Love Surprise for Krithika

## Add your files to the `media` folder
welcome.jpg, 1.jpg to 4.jpg (add more if you like), future.jpg, video.mp4, poster.jpg, music.mp3.
Names must match exactly, including capital letters. Compress large videos.

## Edit (only you)
1. Open `editor.html` on your computer and choose `content.json`.
2. Change the text, then download and replace the old `content.json`.
- Photos: one line each, `media/5.jpg | caption`. Reorder or delete lines.
- `order`: rearrange or remove page numbers.
- `backgrounds`: e.g. {"1":"media/bg1.jpg"} puts your own artwork behind a page.

## Publish
Copy everything except `editor.html` and `README.md` into a new folder and drag it onto https://app.netlify.com/drop, then sign in to keep the site.
Only someone with your Netlify account can change the published site.
Anyone who has the link can see it, photos included, so share it only with her.

## Preview before publishing
Run `python3 -m http.server` in this folder and open http://localhost:8000.
Double-clicking index.html will not load the content.
