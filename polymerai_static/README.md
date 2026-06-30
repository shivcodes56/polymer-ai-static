# PolymerAI — Static Dashboard (HTML/CSS/JS)

Pure HTML + CSS + vanilla JavaScript. No React, no build step.

## Files
- `index.html`
- `style.css`
- `script.js`

## Run locally
Just open `index.html` in a browser, or:
```
python3 -m http.server 8000
```

## Flask integration
```
your_flask_app/
├── app.py
├── templates/
│   └── index.html        # copy this file here
└── static/
    ├── style.css
    └── script.js
```
In `index.html`, update the asset paths:
```html
<link rel="stylesheet" href="{{ url_for('static', filename='style.css') }}">
<script src="{{ url_for('static', filename='script.js') }}"></script>
```
Then in `app.py`:
```python
from flask import Flask, render_template
app = Flask(__name__)

@app.route("/")
def home():
    return render_template("index.html")

if __name__ == "__main__":
    app.run(debug=True)
```
