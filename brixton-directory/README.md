# Brixton SDA Skills Directory

A simple, mobile-friendly directory of church members and the skills/services
they can offer (finance, legal, carpentry, decoration, etc.), backed by a
Google Sheet.

## Files

- `index.html` - the directory web page (search + category filters)
- `google-apps-script.js` - turns your Google Sheet into a free JSON API
- `sample-data.csv` - example rows showing the expected column format

## Setup (5 minutes)

### 1. Create the Google Sheet
Create a new Google Sheet. In row 1, add these exact column headers:

```
id | name | category | primarySkill | secondarySkills | phone | email | availability
```

You can copy the rows from `sample-data.csv` in to get started, or just
start adding church members directly.

`category` should be one of: `Trades`, `Professional`, `Creative`, `Other`
(these match the filter buttons on the page).

### 2. Turn the Sheet into an API
1. In the Sheet, go to **Extensions > Apps Script**.
2. Delete the existing code and paste in the contents of `google-apps-script.js`.
3. Click **Save**.
4. Click **Deploy > New deployment**.
5. Click the gear icon, choose **Web app**.
6. Set "Execute as" to **Me** and "Who has access" to **Anyone**.
7. Click **Deploy** and authorize when prompted.
8. Copy the **Web app URL** (ends in `/exec`).

### 3. Connect the website to the Sheet
Open `index.html` and replace:

```js
const API_URL = "YOUR_GOOGLE_WEB_APP_URL_HERE";
```

with the URL you copied.

### 4. (Optional) Let members submit their own profile
Create a Google Form with fields matching the sheet columns (name, category,
primarySkill, secondarySkills, phone, email, availability), and set its
responses to go into the same Sheet (as new rows - just make sure the
columns line up, or add an `id` formula).

Then in `index.html`, replace:

```js
const FORM_URL = "YOUR_GOOGLE_FORM_URL_HERE";
```

with your form's share link.

### 5. View the site
Open `index.html` in a browser, or run a local server:

```bash
python3 -m http.server 8000
```

then visit http://localhost:8000/brixton-directory/

## Privacy note

This page is publicly accessible to anyone with the link, and it displays
real names, phone numbers, and emails. Consider:

- Only sharing the link with church members (e.g. via the weekly bulletin/WhatsApp)
- Keeping the Google Sheet itself private (the Apps Script API only exposes
  the columns you put in row 1 - don't add anything sensitive beyond what's
  needed)
