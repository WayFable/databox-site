/**
 * MI-RA:Datasets request inbox: a Google Apps Script web app that the site's request API and MCP
 * server post to. Each request becomes a row in this Sheet and an email to the team.
 *
 * Setup (about five minutes, in your own Google account):
 * 1. Make a new Google Sheet, then open Extensions > Apps Script and paste this file in.
 * 2. Project Settings > Script properties: add SECRET (any long random text) and
 *    NOTIFY_EMAIL (where new requests should be emailed; separate several with commas,
 *    for example mira@ihubiitmandi.in, gagan@ihubiitmandi.in).
 * 3. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
 *    Copy the web app URL.
 * 4. In Vercel > Project > Settings > Environment Variables add
 *    DATABOX_REQUEST_WEBHOOK = the web app URL and DATABOX_WEBHOOK_SECRET = the same SECRET.
 *    Redeploy.
 */
const HEADERS = ['Received', 'Source', 'Name', 'Email', 'Organisation', 'Use', 'Performers',
  'Motions', 'Styles', 'Deliverables', 'Data streams', 'Volume', 'Needed by', 'Notes'];

function doPost(e) {
  const props = PropertiesService.getScriptProperties();
  let data;
  try { data = JSON.parse(e.postData.contents); } catch (err) { return reply({ ok: false, error: 'bad json' }); }
  if (!data || data.secret !== props.getProperty('SECRET')) return reply({ ok: false, error: 'forbidden' });

  const r = data.request || {};
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
  if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);
  // A leading apostrophe stops Sheets from reading a value as a formula.
  const safe = v => { const s = Array.isArray(v) ? v.join('; ') : String(v || ''); return /^[=+\-@]/.test(s) ? "'" + s : s; };
  sheet.appendRow([data.received_at || new Date().toISOString(), r.source, r.name, r.email, r.organisation, r.use,
    r.performers, r.motions, r.styles, r.deliverables, r.streams, r.volume, r.needed_by, r.notes].map(safe));

  const to = props.getProperty('NOTIFY_EMAIL');
  if (to) MailApp.sendEmail({ to: to, replyTo: r.email, subject: String(data.subject || 'MI-RA:Datasets capture request'), body: String(data.summary || '') });
  return reply({ ok: true });
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
