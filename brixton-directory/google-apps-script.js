// Paste this into Extensions > Apps Script in your Google Sheet, then
// Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).
// Copy the resulting /exec URL into API_URL in index.html.
//
// Expected Sheet headers in row 1 (exact spelling):
// id | name | category | primarySkill | secondarySkills | phone | email | availability

function doGet() {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  const data = sheet.getDataRange().getValues();

  const headers = data[0];
  const rows = data.slice(1);

  const formattedData = rows.map(row => {
    let obj = {};
    headers.forEach((header, i) => {
      obj[header] = String(row[i]);
    });
    return obj;
  });

  return ContentService.createTextOutput(JSON.stringify(formattedData))
    .setMimeType(ContentService.MimeType.JSON);
}
