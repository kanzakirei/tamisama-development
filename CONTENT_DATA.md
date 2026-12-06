# Content CSV files

## Gallery

Edit `src/js/data/gallery.csv` to manage gallery cards. The required columns are:

| Column | Description |
| --- | --- |
| `title` | Card title and image alt text |
| `image` | Image filename inside `src/img/gallery/` |
| `date` | Date shown in the popup; leave empty to show `---` |
| `created_by` | Creator shown in the popup; leave empty to show `---` |
| `created_by_url` | Optional absolute HTTP(S) link for the creator; leave empty to show the creator name without a link |

Use one row per item. A creator URL requires a creator name. Put the newest item last in the CSV; the gallery page lists newest first, and the index preview uses the last row. Quote values containing commas and double embedded quotes.

## Videos

Edit `src/js/data/videos.csv` to manage the Twitch clips shown in the STREAM carousel. Its `clip` column contains only the unique clip ID; put the newest clip last, and the carousel displays newest to oldest. The page script adds each ID to the existing Twitch embed URL and `parent` parameter.
