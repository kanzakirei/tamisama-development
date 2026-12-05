# Content CSV files

## Gallery

Edit `src/js/data/gallery.csv` to manage gallery cards. The required columns are:

| Column | Description |
| --- | --- |
| `title` | Card title and image alt text |
| `image` | Image filename inside `src/img/gallery/` |
| `date` | Date shown in the popup; leave empty to show `---` |
| `created_by` | Creator shown in the popup; leave empty to show `---` |

Use one row per item. Quote values containing commas and double embedded quotes.

## Videos

Edit `src/js/data/videos.csv` to manage the Twitch clips shown in the STREAM carousel. Its `clip` column contains only the unique clip ID; the page script adds it to the existing Twitch embed URL and `parent` parameter.
