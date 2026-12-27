// Prevoxa360 Client Dashboard API v5 - client login + hidden admin + LinkedIn fetch + profile score tool
// v3: Clients columns J linkedin_url, K fetch_status. Saving a client with a
// LinkedIn URL queues a fetch request (fetch_status=Pending) and emails Ravi;
// Muse fetches the profile signed in as Ravi (LinkedIn blocks unauthenticated
// fetch, so the script never scrapes) and fills the Before sections.
// Run setup() once after pasting: it migrates headers and may prompt MailApp
// authorization. Client login never exposes linkedin_url/fetch_status.
// Deploy: paste this whole file into the existing standalone Apps Script project
// "Prevoxa360 Client Dashboard API" (prevoxa360@gmail.com), Save, then
// Deploy > Manage deployments > edit (pencil) > Version: New version > Deploy.
// That keeps the same /exec URL, so client-login and admin pages need no change.
// First run after deploy may ask to authorize Drive access (for image uploads):
// run setup() once in the editor and Allow, or authorize when prompted.
// Client login: mobile + 4-digit PIN, stored only as SHA256(mobile:pin:prevoxa360).
// Unknown number / wrong PIN / malformed input all return {status:"under_process"}.
// Admin: actions starting with "admin" in the POST body. Admin PIN (6-digit) is
// set once from the hidden /admin/ page and stored only as
// SHA256(pin:prevoxa360-admin) in the Config tab. Every admin action except
// adminStatus/adminSetPin verifies the admin PIN server-side; wrong PIN
// returns {status:"denied"}. IMPORTANT: Ravi must open /admin/ and set the
// admin PIN immediately after deploying, before anyone else can claim it.

// Backend sheet "Prevoxa360 Client Dashboard Backend" under prevoxa360@gmail.com.
var SHEET_ID = '1an7YZkjjda4HBx0519UYGzzCyxNGLnVQcCfn4hjAh2k';

function getSpreadsheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (ss) return ss;
  if (SHEET_ID && SHEET_ID !== 'REPLACE_WITH_NEW_SHEET_ID') return SpreadsheetApp.openById(SHEET_ID);
  throw new Error('No active spreadsheet and SHEET_ID not set');
}

function doPost(e) {
  var out = { status: 'under_process' };
  try {
    var body = JSON.parse(e.postData.contents || '{}');
    if (body.action && String(body.action).indexOf('admin') === 0) {
      return jsonOut_(handleAdmin_(body));
    }
    if (body.action === 'scoreRequest') return jsonOut_(scoreRequest_(body));
    if (body.action === 'validateCoupon') return jsonOut_(validateCoupon_(body));
    if (body.action === 'createPaymentOrder') return jsonOut_(createPaymentOrder_(body));
    if (body.action === 'verifyPayment') return jsonOut_(verifyPayment_(body));
    if (body.action === 'scoreResult') return jsonOut_(scoreResult_(body));
    var mobile = String(body.mobile || '').replace(/\D/g, '');
    var pin = String(body.pin || '');
    if (mobile.length === 10 && pin.length === 4) {
      var ss = getSpreadsheet_();
      var clients = ss.getSheetByName('Clients').getDataRange().getValues();
      var hash = sha256(mobile + ':' + pin + ':prevoxa360');
      for (var i = 1; i < clients.length; i++) {
        if (String(clients[i][0]) === mobile && String(clients[i][1]) === hash) {
          var rows = ss.getSheetByName('Sections').getDataRange().getValues();
          var sections = [];
          for (var j = 1; j < rows.length; j++) {
            if (String(rows[j][0]) === mobile) {
              sections.push({ sort: Number(rows[j][1]) || 0, title: rows[j][2], before: rows[j][3], after: rows[j][4] });
            }
          }
          sections.sort(function (a, b) { return a.sort - b.sort; });
          out = { status: 'ok', client: { name: clients[i][2], title: clients[i][3], company: clients[i][4], location: clients[i][5], photoUrl: clients[i][6], bannerUrl: clients[i][7] }, sections: sections };
          break;
        }
      }
    }
  } catch (err) { out = { status: 'under_process' }; }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}

function sha256(s) {
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, s, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

// Run once from the Apps Script editor. Idempotent: safe to re-run; it will not
// duplicate the demo client or its sections, and will not delete real client rows.
function setup() {
  var ss = getSpreadsheet_();
  var clientHeaders = ['mobile', 'pin_hash', 'name', 'title', 'company', 'location', 'photo_url', 'banner_url', 'status', 'linkedin_url', 'fetch_status'];
  var sectionHeaders = ['mobile', 'sort', 'title', 'before', 'after'];
  var clientsSheet = ensureSheet_(ss, 'Clients', clientHeaders);
  ensureClientHeaders_(clientsSheet);
  var sectionsSheet = ensureSheet_(ss, 'Sections', sectionHeaders);
  ensureSheet_(ss, 'Config', ['key', 'value']);
  ensureSheet_(ss, 'ScoreRequests', SCORE_HEADERS_);
  setupPaymentSheets_(ss);
  var seed = {
  "clients": [
    [
      "9876543210",
      "61497de5164e8567c9adf2e1570d7a96370ceb46639d723df15b1e58024d013f",
      "Ranvijay Singh",
      "Deputy Manager",
      "ICICI Bank",
      "Gurugram, Haryana, India",
      "",
      "/assets/clients/ranvijay-banner.png",
      "Delivered"
    ]
  ],
  "sections": [
    [
      "9876543210",
      "1",
      "Headline",
      "Deputy Manager @ ICICI Bank | Wealth Management & HNI Client Advisory | 350+ Client Portfolio Experience | Investment & Mutual Fund Advisory | 120%+ Revenue Achievement | Banking & Financial Services",
      "Deputy Manager at ICICI Bank | HNI Relationship Management | Wealth Advisory, Mutual Funds & Insurance | 120%+ Target Achievement"
    ],
    [
      "9876543210",
      "2",
      "About",
      "I am a Wealth Management Professional with experience in banking, financial services, and client relationship management. Currently working as a Deputy Manager at ICICI Bank, I specialize in managing HNI and wealth clients, providing investment advisory, and delivering tailored financial solutions aligned with clients' financial goals.\n\nIn my current role, I manage a portfolio of 350+ wealth and HNI clients, focusing on portfolio growth, client retention, and revenue generation. I have consistently achieved strong business performance, including 120%+ revenue achievement, through strategic client engagement, cross-selling, and relationship deepening.",
      "I help HNI and retail clients grow, protect and simplify their wealth.\n\nAs Deputy Manager at ICICI Bank in Gurgaon, I manage a diversified portfolio of 350+ HNI and retail clients across wealth advisory, mutual funds and insurance. I have consistently delivered 110-120%+ of revenue targets while improving client retention by 25%.\n\nMy approach is simple: understand the goal first, then build the portfolio around it, not the other way round.\n\nOpen to conversations on wealth planning, mutual funds and long-term financial goals."
    ],
    [
      "9876543210",
      "3",
      "Experience 1 - ICICI Bank",
      "Wealth Relationship Manager\nICICI Bank - Full-time\nMay 2025 - Present\nNew Delhi, Delhi, India - On-site\n\nHandling wealth and HNI Client",
      "Wealth Relationship Manager | ICICI Bank\n\n- Manage a diversified portfolio of 350+ HNI and retail clients across wealth advisory, mutual funds and insurance\n- Consistently delivered 110%+ of monthly revenue targets\n- Improved client retention by 25% through proactive engagement and personalised advisory\n- Advise clients on goal-based investing, protection planning and portfolio rebalancing"
    ],
    [
      "9876543210",
      "4",
      "Experience 2 - ICICI Securities",
      "Assistant Manager\nICICI Securities - Full-time\nFeb 2024 - May 2025\nDelhi, India\n\n(no description on profile)",
      "Chief Relationship Manager | ICICI Securities\n\n- Managed a 350+ client portfolio across mutual funds and equity advisory\n- Consistently achieved 120%+ of monthly sales targets, quarter after quarter\n- Drove repeat investments through structured portfolio reviews"
    ],
    [
      "9876543210",
      "5",
      "Experience 3 - Aditya Birla Capital",
      "Relationship Manager\nAditya Birla Capital - Full-time\nJan 2023 - Jul 2026\nGurugram, Haryana, India - On-site\n\nWorking in Aditya Birla Sun Life Insurance",
      "Relationship Manager | Aditya Birla Capital\n\n- Drove bancassurance sales of life and health insurance through bank partnerships\n- Consistently met monthly targets with a strong policy conversion ratio\n- Built branch-level relationships that kept lead flow and referrals consistent"
    ],
    [
      "9876543210",
      "6",
      "Experience 4 - HealthKart",
      "Account Advisor\nHealthcart.com\nJan 2020 - Present\n\nCoordinte with Team / Solve Problem / Maintaining Relation with client and Vendor\n\nKey Account Manager\nHealthcart.com\nJul 2026 -\n(no description)",
      "Key Account Advisor | HealthKart\n\n- Managed key customer accounts, escalations and relationship deepening\n- Improved customer retention through structured follow-up and resolution processes\n- All-Star Club Member (2021) for elite performance\n\nPlease fix the dates and remove the duplicate entry."
    ],
    [
      "9876543210",
      "7",
      "Experience 5 - Teleperformance",
      "Subject Matter Expert\nTele performance\nNov 2021 - Dec 2022\n\n(no description on profile)",
      "Customer Service Executive | Teleperformance\n\n- Handled SBI Credit Card customer queries with top CSAT scores\n- Best Employee Award (2019) for outstanding customer service"
    ],
    [
      "9876543210",
      "8",
      "Skills",
      "Sales\nTeam Management\nProblem Solving\nDecision-Making\n\n(Only 4 skills listed)",
      "Relationship Management, Wealth Management, Mutual Funds\n\nAlso add: HNI Client Management, Insurance Advisory, Portfolio Management, Client Retention, Cross-Selling, Financial Planning, Retail Banking\n\nPin these top 3: Relationship Management, Wealth Management, Mutual Funds"
    ],
    [
      "9876543210",
      "9",
      "Settings for Better Visibility",
      "39 followers, 38 connections\nProfile visibility settings not optimised",
      "1. Turn ON Open to work for recruiters only (Settings > Job seeking preferences).\n2. Set profile visibility to Public (Settings > Visibility > Edit your public profile).\n3. Show profile photo to all LinkedIn members.\n4. Location Gurugram, industry Banking.\n5. Claim a clean custom URL with your name and domain.\n6. Follow 20 leaders in banking and wealth; comment on 3 posts daily.\n7. Connect with 10 relevant people daily with a short personal note."
    ]
  ]
};
  seed.clients.forEach(function (row) {
    if (!rowExists_(clientsSheet, row[0])) clientsSheet.appendRow(row);
  });
  seed.sections.forEach(function (row) {
    if (!sectionExists_(sectionsSheet, row[0], row[1])) sectionsSheet.appendRow(row);
  });
  // Remove the default empty Sheet1 if it is still there and unused.
  var def = ss.getSheetByName('Sheet1');
  if (def && ss.getSheets().length > 1 && def.getLastRow() === 0) ss.deleteSheet(def);
  Logger.log('Setup done. Spreadsheet ID: ' + ss.getId());
  Logger.log('Demo login: mobile 9876543210, PIN 1234 (hash only stored).');
  return ss.getId();
}

function ensureSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) sheet = ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

// Migration: extend Clients header row with any missing trailing columns
// (v3 adds linkedin_url, fetch_status) without touching existing rows.
function ensureClientHeaders_(sheet) {
  var headers = ['mobile', 'pin_hash', 'name', 'title', 'company', 'location', 'photo_url', 'banner_url', 'status', 'linkedin_url', 'fetch_status'];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
    return sheet;
  }
  var current = sheet.getRange(1, 1, 1, Math.max(sheet.getLastColumn(), 1)).getValues()[0];
  for (var i = 0; i < headers.length; i++) {
    if (String(current[i] || '') !== headers[i]) {
      sheet.getRange(1, i + 1).setValue(headers[i]);
    }
  }
  return sheet;
}

function rowExists_(sheet, mobile) {
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0]) === String(mobile)) return true;
  }
  return false;
}

function sectionExists_(sheet, mobile, sort) {
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0]) === String(mobile) && String(values[i][1]) === String(sort)) return true;
  }
  return false;
}

// ---------------------------------------------------------------------------
// Hidden admin API (used only by the noindex /admin/ page; no public link)
// ---------------------------------------------------------------------------

function jsonOut_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function configSheet_() {
  var ss = getSpreadsheet_();
  return ensureSheet_(ss, 'Config', ['key', 'value']);
  ensureSheet_(ss, 'ScoreRequests', SCORE_HEADERS_);
}

function configGet_(key) {
  var values = configSheet_().getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0]) === key) return String(values[i][1] || '');
  }
  return '';
}

function configSet_(key, value) {
  var sheet = configSheet_();
  var values = sheet.getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0]) === key) {
      sheet.getRange(i + 1, 2).setValue(value);
      return;
    }
  }
  sheet.appendRow([key, value]);
}

function adminPinHash_(pin) {
  return sha256(String(pin) + ':prevoxa360-admin');
}

function verifyAdmin_(body) {
  var stored = configGet_('admin_pin_hash');
  if (!stored) return false;
  var pin = String(body.adminPin || '');
  if (!/^\d{6}$/.test(pin)) return false;
  return adminPinHash_(pin) === stored;
}

function handleAdmin_(body) {
  var action = String(body.action || '');
  try {
    if (action === 'adminStatus') {
      return { status: 'ok', pinSet: !!configGet_('admin_pin_hash') };
    }
    if (action === 'adminSetPin') {
      if (configGet_('admin_pin_hash')) return { status: 'denied', message: 'Admin PIN is already set.' };
      var newPin = String(body.adminPin || '');
      if (!/^\d{6}$/.test(newPin)) return { status: 'error', message: 'Admin PIN must be exactly 6 digits.' };
      var lock1 = LockService.getScriptLock();
      lock1.waitLock(10000);
      try {
        if (configGet_('admin_pin_hash')) return { status: 'denied', message: 'Admin PIN is already set.' };
        configSet_('admin_pin_hash', adminPinHash_(newPin));
      } finally { lock1.releaseLock(); }
      return { status: 'ok', pinSet: true };
    }
    // Every other admin action must prove the admin PIN.
    if (!verifyAdmin_(body)) return { status: 'denied' };
    if (action === 'adminLogin') return { status: 'ok' };
    if (action === 'adminList') return adminList_();
    if (action === 'adminSaveClient') return adminSaveClient_(body);
    if (action === 'adminDeleteClient') return adminDeleteClient_(body);
    if (action === 'adminGetSections') return adminGetSections_(body);
    if (action === 'adminSaveSections') return adminSaveSections_(body);
    if (action === 'adminUploadImage') return adminUploadImage_(body);
    if (action === 'adminMarkFetched') return adminMarkFetched_(body);
    return { status: 'error', message: 'Unknown admin action.' };
  } catch (err) {
    return { status: 'error', message: String(err && err.message ? err.message : err) };
  }
}

function clientsSheet_() {
  var sheet = ensureSheet_(getSpreadsheet_(), 'Clients',
    ['mobile', 'pin_hash', 'name', 'title', 'company', 'location', 'photo_url', 'banner_url', 'status', 'linkedin_url', 'fetch_status']);
  return ensureClientHeaders_(sheet);
}

function sectionsSheet_() {
  return ensureSheet_(getSpreadsheet_(), 'Sections', ['mobile', 'sort', 'title', 'before', 'after']);
}

function cleanMobile_(value) {
  return String(value || '').replace(/\D/g, '');
}

function findClientRow_(values, mobile) {
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][0]) === mobile) return i; // 0-based index into values; sheet row = i + 1
  }
  return -1;
}

function adminList_() {
  var clients = clientsSheet_().getDataRange().getValues();
  var sections = sectionsSheet_().getDataRange().getValues();
  var counts = {};
  for (var j = 1; j < sections.length; j++) {
    var m = String(sections[j][0]);
    counts[m] = (counts[m] || 0) + 1;
  }
  var out = [];
  for (var i = 1; i < clients.length; i++) {
    if (!String(clients[i][0])) continue;
    out.push({
      mobile: String(clients[i][0]),
      name: clients[i][2] || '',
      title: clients[i][3] || '',
      company: clients[i][4] || '',
      location: clients[i][5] || '',
      photoUrl: clients[i][6] || '',
      bannerUrl: clients[i][7] || '',
      status: clients[i][8] || '',
      linkedinUrl: clients[i][9] || '',
      fetchStatus: clients[i][10] || '',
      sectionsCount: counts[String(clients[i][0])] || 0
    });
  }
  out.sort(function (a, b) { return String(a.name).localeCompare(String(b.name)); });
  return { status: 'ok', clients: out };
}

function adminSaveClient_(body) {
  var mobile = cleanMobile_(body.mobile);
  if (mobile.length !== 10) return { status: 'error', message: 'Mobile number must be exactly 10 digits.' };
  var name = String(body.name || '').trim();
  if (!name) return { status: 'error', message: 'Client name is required.' };
  var pin = String(body.pin || '').replace(/\D/g, '');
  if (pin && pin.length !== 4) return { status: 'error', message: 'Client PIN must be exactly 4 digits.' };

  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = clientsSheet_();
    var values = sheet.getDataRange().getValues();
    var idx = findClientRow_(values, mobile);
    var existing = idx >= 0 ? values[idx] : null;
    if (!existing && !pin) return { status: 'error', message: 'Set a 4-digit PIN for the new client.' };
    var linkedinUrl = String(body.linkedinUrl || '').trim();
    var existingUrl = existing ? String(existing[9] || '') : '';
    var existingFetch = existing ? String(existing[10] || '') : '';
    if (!linkedinUrl) linkedinUrl = existingUrl; // empty keeps existing
    var fetchStatus = existingFetch;
    var queueFetch = false;
    if (linkedinUrl && (!existing || linkedinUrl !== existingUrl || existingFetch !== 'Done')) {
      fetchStatus = 'Pending';
      queueFetch = true;
    }
    var row = [
      mobile,
      pin ? sha256(mobile + ':' + pin + ':prevoxa360') : String(existing[1] || ''),
      name,
      String(body.title || ''),
      String(body.company || ''),
      String(body.location || ''),
      body.photoUrl !== undefined ? String(body.photoUrl || '') : (existing ? String(existing[6] || '') : ''),
      body.bannerUrl !== undefined ? String(body.bannerUrl || '') : (existing ? String(existing[7] || '') : ''),
      String(body.status || 'Under Process'),
      linkedinUrl,
      fetchStatus
    ];
    if (existing) {
      sheet.getRange(idx + 1, 1, 1, row.length).setValues([row]);
    } else {
      sheet.appendRow(row);
    }
    if (queueFetch) notifyFetchRequest_(name, mobile, linkedinUrl);
    return { status: 'ok', created: !existing, mobile: mobile, linkedinUrl: linkedinUrl, fetchStatus: fetchStatus, fetchQueued: queueFetch };
  } finally { lock.releaseLock(); }
}

// Email Ravi so Muse picks up the fetch request. Never fail the save on mail.
function notifyFetchRequest_(name, mobile, linkedinUrl) {
  try {
    MailApp.sendEmail(
      'ravi.srivastav1798@gmail.com',
      'Prevoxa360 fetch request: ' + mobile,
      'New LinkedIn fetch request from Prevoxa360 admin.\n\n' +
      'Name: ' + name + '\n' +
      'Mobile: ' + mobile + '\n' +
      'LinkedIn URL: ' + linkedinUrl + '\n\n' +
      'Fetch this profile signed in as Ravi and fill the Before sections for this client, then mark fetch_status Done.'
    );
  } catch (err) { /* save must not fail because of mail */ }
}

function adminMarkFetched_(body) {
  var mobile = cleanMobile_(body.mobile);
  if (mobile.length !== 10) return { status: 'error', message: 'Mobile number must be exactly 10 digits.' };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = clientsSheet_();
    var values = sheet.getDataRange().getValues();
    var idx = findClientRow_(values, mobile);
    if (idx < 0) return { status: 'error', message: 'Client not found.' };
    sheet.getRange(idx + 1, 11).setValue('Done');
    return { status: 'ok', mobile: mobile, fetchStatus: 'Done' };
  } finally { lock.releaseLock(); }
}

function adminDeleteClient_(body) {
  var mobile = cleanMobile_(body.mobile);
  if (mobile.length !== 10) return { status: 'error', message: 'Mobile number must be exactly 10 digits.' };
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = clientsSheet_();
    var values = sheet.getDataRange().getValues();
    var idx = findClientRow_(values, mobile);
    if (idx < 0) return { status: 'error', message: 'Client not found.' };
    sheet.deleteRow(idx + 1);
    deleteSectionsFor_(mobile);
    return { status: 'ok', mobile: mobile };
  } finally { lock.releaseLock(); }
}

function deleteSectionsFor_(mobile) {
  var sheet = sectionsSheet_();
  var values = sheet.getDataRange().getValues();
  for (var i = values.length - 1; i >= 1; i--) {
    if (String(values[i][0]) === mobile) sheet.deleteRow(i + 1);
  }
}

function adminGetSections_(body) {
  var mobile = cleanMobile_(body.mobile);
  if (mobile.length !== 10) return { status: 'error', message: 'Mobile number must be exactly 10 digits.' };
  var rows = sectionsSheet_().getDataRange().getValues();
  var sections = [];
  for (var j = 1; j < rows.length; j++) {
    if (String(rows[j][0]) === mobile) {
      sections.push({ sort: Number(rows[j][1]) || 0, title: rows[j][2] || '', before: rows[j][3] || '', after: rows[j][4] || '' });
    }
  }
  sections.sort(function (a, b) { return a.sort - b.sort; });
  return { status: 'ok', mobile: mobile, sections: sections };
}

function adminSaveSections_(body) {
  var mobile = cleanMobile_(body.mobile);
  if (mobile.length !== 10) return { status: 'error', message: 'Mobile number must be exactly 10 digits.' };
  var sections = body.sections;
  if (!sections || Object.prototype.toString.call(sections) !== '[object Array]') {
    return { status: 'error', message: 'Sections must be a list.' };
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var clients = clientsSheet_().getDataRange().getValues();
    if (findClientRow_(clients, mobile) < 0) return { status: 'error', message: 'Save the client first, then save sections.' };
    deleteSectionsFor_(mobile);
    var sheet = sectionsSheet_();
    var saved = 0;
    for (var i = 0; i < sections.length; i++) {
      var s = sections[i] || {};
      var title = String(s.title || '').trim();
      var before = String(s.before || '');
      var after = String(s.after || '');
      if (!title && !before.trim() && !after.trim()) continue; // skip fully empty rows
      sheet.appendRow([mobile, saved + 1, title, before, after]);
      saved++;
    }
    return { status: 'ok', mobile: mobile, saved: saved };
  } finally { lock.releaseLock(); }
}

function adminUploadImage_(body) {
  var mobile = cleanMobile_(body.mobile);
  if (mobile.length !== 10) return { status: 'error', message: 'Enter the client mobile number before uploading.' };
  var kind = String(body.kind || '');
  if (kind !== 'photo' && kind !== 'banner') return { status: 'error', message: 'Image kind must be photo or banner.' };
  var mime = String(body.mimeType || '');
  if (mime.indexOf('image/') !== 0) return { status: 'error', message: 'Only image files can be uploaded.' };
  var base64 = String(body.dataBase64 || '');
  if (!base64) return { status: 'error', message: 'No image data received.' };
  if (base64.length > 9000000) return { status: 'error', message: 'Image is too large. Please use an image under about 6 MB.' };
  var filename = String(body.filename || (mobile + '-' + kind + '.png')).replace(/[^\w.\- ]/g, '_');
  if (filename.indexOf(mobile) !== 0) filename = mobile + '-' + kind + '-' + filename;

  var lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    var folders = DriveApp.getFoldersByName('Prevoxa360 Client Images');
    var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder('Prevoxa360 Client Images');
    var blob = Utilities.newBlob(Utilities.base64Decode(base64), mime, filename);
    var file = folder.createFile(blob);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    var url = 'https://drive.google.com/uc?export=view&id=' + file.getId();

    // If the client already exists, point their photo/banner at the new image.
    var sheet = clientsSheet_();
    var values = sheet.getDataRange().getValues();
    var idx = findClientRow_(values, mobile);
    if (idx >= 0) {
      sheet.getRange(idx + 1, kind === 'photo' ? 7 : 8).setValue(url);
    }
    return { status: 'ok', url: url, fileId: file.getId(), kind: kind, mobile: mobile, clientUpdated: idx >= 0 };
  } finally { lock.releaseLock(); }
}


// ---------------------------------------------------------------------------
// LinkedIn Profile Score tool (public /linkedin-score/ page)
// User submits name + mobile + LinkedIn URL only. LinkedIn blocks
// unauthenticated fetch, so the request is queued and emailed to Ravi;
// Muse fetches the profile signed in as Ravi, scores it (HARD CAP 75/100)
// and writes the report into this row. User reads it with mobile + code.
// Rubric (maxima sum to 75): Headline 15, About 15, Experience 20,
// Skills 10, Visibility 15. Total must never exceed 75.
// ---------------------------------------------------------------------------
var SCORE_HEADERS_ = ['code','created','name','mobile','linkedin_url','status','score','headline_score','about_score','experience_score','skills_score','visibility_score','feedback','strengths','gaps'];

function scoreSheet_() {
  return ensureSheet_(getSpreadsheet_(), 'ScoreRequests', SCORE_HEADERS_);
}

function scoreRequest_(body) {
  var name = String(body.name || '').trim();
  var mobile = cleanMobile_(body.mobile);
  var url = String(body.linkedinUrl || '').trim();
  if (!name) return { status: 'error', message: 'Please enter your name.' };
  if (!/^[6-9]\d{9}$/.test(mobile)) return { status: 'error', message: 'Please enter a valid 10-digit mobile number.' };
  if (!/^https?:\/\/(www\.)?linkedin\.com\/in\/[A-Za-z0-9\-_%]+\/?(\?.*)?$/i.test(url)) {
    return { status: 'error', message: 'Please enter a valid LinkedIn profile URL, for example https://www.linkedin.com/in/yourname/' };
  }
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var sheet = scoreSheet_();
    var values = sheet.getDataRange().getValues();
    // Reuse a pending request for same mobile+url instead of duplicating.
    for (var i = 1; i < values.length; i++) {
      if (String(values[i][3]) === mobile && String(values[i][4]) === url && String(values[i][5]) === 'Pending') {
        return { status: 'ok', code: String(values[i][0]), alreadyPending: true };
      }
    }
    var chars = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
    var code = '';
    var exists = true;
    while (exists) {
      code = '';
      for (var c = 0; c < 6; c++) code += chars.charAt(Math.floor(Math.random() * chars.length));
      exists = false;
      for (var j = 1; j < values.length; j++) { if (String(values[j][0]) === code) { exists = true; break; } }
    }
    sheet.appendRow([code, new Date(), name, mobile, url, 'Pending', '', '', '', '', '', '', '', '', '']);
    try {
      MailApp.sendEmail('ravi.srivastav1798@gmail.com',
        'Prevoxa360 score request: ' + mobile,
        'New LinkedIn profile score request.\n\nName: ' + name + '\nMobile: ' + mobile +
        '\nLinkedIn URL: ' + url + '\nCode: ' + code +
        '\n\nFetch this profile signed in as Ravi, score it with HARD CAP 75/100 ' +
        '(Headline 15, About 15, Experience 20, Skills 10, Visibility 15), ' +
        'write score, category scores, feedback, strengths and gaps into the ' +
        'ScoreRequests row with code ' + code + ' and set status Done.');
    } catch (err) { /* request must not fail because of mail */ }
    return { status: 'ok', code: code };
  } finally { lock.releaseLock(); }
}

function scoreResult_(body) {
  var mobile = cleanMobile_(body.mobile);
  var code = String(body.code || '').trim().toUpperCase();
  if (mobile.length !== 10 || code.length !== 6) return { status: 'error', message: 'Enter your 10-digit mobile number and 6-character code.' };
  var values = scoreSheet_().getDataRange().getValues();
  for (var i = 1; i < values.length; i++) {
    if (String(values[i][3]) === mobile && String(values[i][0]).toUpperCase() === code) {
      if (String(values[i][5]) !== 'Done') return { status: 'pending', name: values[i][2] };
      var score = Math.min(75, Math.max(0, Number(values[i][6]) || 0)); // hard cap 75
      return {
        status: 'done', name: values[i][2], score: score,
        headlineScore: Number(values[i][7]) || 0,
        aboutScore: Number(values[i][8]) || 0,
        experienceScore: Number(values[i][9]) || 0,
        skillsScore: Number(values[i][10]) || 0,
        visibilityScore: Number(values[i][11]) || 0,
        feedback: values[i][12] || '', strengths: values[i][13] || '', gaps: values[i][14] || ''
      };
    }
  }
  return { status: 'error', message: 'No report found for this mobile number and code. Please check and try again.' };
}

// ---------------------------------------------------------------------------
// Razorpay payment gateway (v5)
// Secrets come only from Script Properties: RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET.
// Never hardcode keys in this file or in website code.
// Coupons are admin-managed in the Coupons sheet. No coupon is active by default.
// ---------------------------------------------------------------------------

var PAYMENT_PRODUCTS_ = {
  profile_review: { name: 'LinkedIn Profile Review', baseAmount: 79, gstRate: 0 },
  resume_makeover: { name: 'Resume Makeover', baseAmount: 1999, gstRate: 0 },
  linkedin_makeover: { name: 'LinkedIn Makeover', baseAmount: 8999, gstRate: 0.18 },
  job_ready: { name: 'Job-Ready Program', baseAmount: 24999, gstRate: 0 },
  linkedin_management: { name: 'LinkedIn Management Program', baseAmount: 49999, gstRate: 0 }
};

var COUPON_HEADERS_ = ['code', 'type', 'value', 'active', 'expiry', 'max_uses', 'used_count', 'applicable_products', 'notes'];
var PAYMENT_HEADERS_ = ['created_at', 'product_id', 'product_name', 'name', 'mobile', 'email', 'designation', 'coupon_code', 'base_amount', 'gst_amount', 'discount_amount', 'final_amount', 'currency', 'razorpay_order_id', 'razorpay_payment_id', 'status', 'verified_at', 'notes'];

function setupPaymentSheets_(ss) {
  ss = ss || getSpreadsheet_();
  ensureSheet_(ss, 'Coupons', COUPON_HEADERS_);
  ensureSheet_(ss, 'Payments', PAYMENT_HEADERS_);
  return { status: 'ok', message: 'Coupons and Payments sheets are ready.' };
}

// Run once manually if setup() was already run before v5.
function setupPayments() {
  return setupPaymentSheets_(getSpreadsheet_());
}

function paymentProduct_(productId) {
  return PAYMENT_PRODUCTS_[String(productId || '')] || null;
}

function roundMoney_(n) {
  return Math.round(Number(n) * 100) / 100;
}

function priceBreakup_(productId, coupon) {
  var product = paymentProduct_(productId);
  if (!product) return null;
  var base = roundMoney_(product.baseAmount);
  var gst = roundMoney_(base * product.gstRate);
  var subtotal = roundMoney_(base + gst);
  var discount = 0;
  if (coupon) {
    if (coupon.type === 'percent') discount = roundMoney_(subtotal * Number(coupon.value) / 100);
    if (coupon.type === 'flat') discount = roundMoney_(Number(coupon.value));
    if (discount > subtotal) discount = subtotal;
  }
  var finalAmount = roundMoney_(subtotal - discount);
  return {
    productId: productId,
    productName: product.name,
    baseAmount: base,
    gstAmount: gst,
    subtotal: subtotal,
    discountAmount: discount,
    finalAmount: finalAmount,
    amountPaise: Math.round(finalAmount * 100),
    currency: 'INR'
  };
}

function findCoupon_(code, productId) {
  code = String(code || '').trim().toUpperCase();
  if (!code) return { ok: false, message: 'Enter a coupon code.' };
  var ss = getSpreadsheet_();
  setupPaymentSheets_(ss);
  var rows = ss.getSheetByName('Coupons').getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0] || '').trim().toUpperCase() !== code) continue;
    var coupon = {
      row: i + 1,
      code: code,
      type: String(rows[i][1] || '').trim().toLowerCase(),
      value: Number(rows[i][2] || 0),
      active: String(rows[i][3] || '').trim().toLowerCase(),
      expiry: rows[i][4],
      maxUses: Number(rows[i][5] || 0),
      usedCount: Number(rows[i][6] || 0),
      applicableProducts: String(rows[i][7] || '').trim()
    };
    if (['true', 'yes', '1', 'active'].indexOf(coupon.active) === -1) {
      return { ok: false, message: 'This coupon is not active.' };
    }
    if (coupon.type !== 'percent' && coupon.type !== 'flat') {
      return { ok: false, message: 'This coupon is not configured correctly.' };
    }
    if (!(coupon.value > 0) || (coupon.type === 'percent' && coupon.value > 100)) {
      return { ok: false, message: 'This coupon is not configured correctly.' };
    }
    if (coupon.expiry) {
      var expiryDate = new Date(coupon.expiry);
      if (!isNaN(expiryDate.getTime()) && expiryDate.getTime() < new Date().getTime()) {
        return { ok: false, message: 'This coupon has expired.' };
      }
    }
    if (coupon.maxUses > 0 && coupon.usedCount >= coupon.maxUses) {
      return { ok: false, message: 'This coupon has reached its usage limit.' };
    }
    if (coupon.applicableProducts) {
      var allowed = coupon.applicableProducts.split(',').map(function (x) { return x.trim(); });
      if (allowed.indexOf(productId) === -1 && allowed.indexOf('all') === -1) {
        return { ok: false, message: 'This coupon does not apply to this service.' };
      }
    }
    return { ok: true, coupon: coupon };
  }
  return { ok: false, message: 'Invalid coupon code.' };
}

function validateCoupon_(body) {
  var productId = String(body.productId || '');
  if (!paymentProduct_(productId)) return { status: 'error', message: 'Invalid service.' };
  var found = findCoupon_(body.couponCode, productId);
  if (!found.ok) return { status: 'error', message: found.message, breakup: priceBreakup_(productId, null) };
  return {
    status: 'ok',
    couponCode: found.coupon.code,
    message: 'Coupon applied.',
    breakup: priceBreakup_(productId, found.coupon)
  };
}

function razorpayKeys_() {
  var props = PropertiesService.getScriptProperties();
  return {
    keyId: props.getProperty('RAZORPAY_KEY_ID') || '',
    keySecret: props.getProperty('RAZORPAY_KEY_SECRET') || ''
  };
}

function createPaymentOrder_(body) {
  var productId = String(body.productId || '');
  var product = paymentProduct_(productId);
  if (!product) return { status: 'error', message: 'Invalid service.' };

  var name = String(body.name || '').trim();
  var mobile = String(body.mobile || '').replace(/\D/g, '');
  var email = String(body.email || '').trim();
  var designation = String(body.designation || '').trim();
  if (!name) return { status: 'error', message: 'Name is required.' };
  if (!/^[6-9]\d{9}$/.test(mobile)) return { status: 'error', message: 'Enter a valid 10 digit mobile number.' };
  if (email && email.indexOf('@') === -1) return { status: 'error', message: 'Enter a valid email address.' };

  var coupon = null;
  var couponCode = String(body.couponCode || '').trim().toUpperCase();
  if (couponCode) {
    var found = findCoupon_(couponCode, productId);
    if (!found.ok) return { status: 'error', message: found.message };
    coupon = found.coupon;
  }

  var breakup = priceBreakup_(productId, coupon);
  if (breakup.amountPaise < 100) return { status: 'error', message: 'Final amount is below the minimum payable amount.' };

  var keys = razorpayKeys_();
  if (!keys.keyId || !keys.keySecret) {
    return { status: 'error', message: 'Payment gateway is not configured yet.' };
  }

  var receipt = 'prevoxa_' + new Date().getTime() + '_' + mobile.slice(-4);
  var payload = {
    amount: breakup.amountPaise,
    currency: 'INR',
    receipt: receipt,
    notes: {
      product_id: productId,
      product_name: product.name,
      customer_name: name,
      mobile: mobile,
      coupon_code: couponCode || ''
    }
  };

  var response = UrlFetchApp.fetch('https://api.razorpay.com/v1/orders', {
    method: 'post',
    contentType: 'application/json',
    headers: {
      Authorization: 'Basic ' + Utilities.base64Encode(keys.keyId + ':' + keys.keySecret)
    },
    payload: JSON.stringify(payload),
    muteHttpExceptions: true
  });

  var result = {};
  try { result = JSON.parse(response.getContentText() || '{}'); } catch (err) { result = {}; }
  if (response.getResponseCode() < 200 || response.getResponseCode() >= 300 || !result.id) {
    return { status: 'error', message: 'Could not create payment order. Please try again.' };
  }

  var ss = getSpreadsheet_();
  setupPaymentSheets_(ss);
  ss.getSheetByName('Payments').appendRow([
    new Date(), productId, product.name, name, mobile, email, designation, couponCode,
    breakup.baseAmount, breakup.gstAmount, breakup.discountAmount, breakup.finalAmount,
    'INR', result.id, '', 'created', '', ''
  ]);

  return {
    status: 'ok',
    keyId: keys.keyId,
    orderId: result.id,
    amountPaise: breakup.amountPaise,
    currency: 'INR',
    productName: product.name,
    breakup: breakup,
    customer: { name: name, mobile: mobile, email: email }
  };
}

function hmacSha256Hex_(message, secret) {
  var bytes = Utilities.computeHmacSha256Signature(message, secret, Utilities.Charset.UTF_8);
  return bytes.map(function (b) { return ('0' + (b & 0xff).toString(16)).slice(-2); }).join('');
}

function verifyPayment_(body) {
  var orderId = String(body.razorpay_order_id || body.orderId || '').trim();
  var paymentId = String(body.razorpay_payment_id || body.paymentId || '').trim();
  var signature = String(body.razorpay_signature || body.signature || '').trim();
  if (!orderId || !paymentId || !signature) {
    return { status: 'error', message: 'Payment verification details are missing.' };
  }

  var keys = razorpayKeys_();
  if (!keys.keySecret) return { status: 'error', message: 'Payment gateway is not configured yet.' };

  var expected = hmacSha256Hex_(orderId + '|' + paymentId, keys.keySecret);
  if (expected !== signature) {
    updatePaymentRow_(orderId, paymentId, 'verification_failed');
    return { status: 'error', message: 'Payment verification failed.' };
  }

  var payment = updatePaymentRow_(orderId, paymentId, 'paid');
  if (payment && payment.couponCode && !payment.couponCounted) {
    incrementCouponUse_(payment.couponCode);
  }
  if (payment) {
    try {
      MailApp.sendEmail(
        'ravi.srivastav1798@gmail.com',
        'Prevoxa360 payment received: ' + payment.productName + ' Rs ' + payment.finalAmount,
        'Payment verified.\n\nService: ' + payment.productName +
        '\nAmount: Rs ' + payment.finalAmount +
        '\nName: ' + payment.name +
        '\nMobile: ' + payment.mobile +
        '\nEmail: ' + payment.email +
        '\nCoupon: ' + (payment.couponCode || 'None') +
        '\nOrder ID: ' + orderId +
        '\nPayment ID: ' + paymentId
      );
    } catch (err) {}
  }

  return { status: 'ok', message: 'Payment verified.', orderId: orderId, paymentId: paymentId };
}

function updatePaymentRow_(orderId, paymentId, status) {
  var ss = getSpreadsheet_();
  setupPaymentSheets_(ss);
  var sheet = ss.getSheetByName('Payments');
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][13]) !== orderId) continue;
    var alreadyPaid = String(rows[i][15]) === 'paid';
    sheet.getRange(i + 1, 15).setValue(paymentId);
    sheet.getRange(i + 1, 16).setValue(status);
    if (status === 'paid') sheet.getRange(i + 1, 17).setValue(new Date());
    return {
      productName: rows[i][2],
      name: rows[i][3],
      mobile: rows[i][4],
      email: rows[i][5],
      couponCode: String(rows[i][7] || ''),
      finalAmount: rows[i][11],
      couponCounted: alreadyPaid
    };
  }
  return null;
}

function incrementCouponUse_(code) {
  var ss = getSpreadsheet_();
  var sheet = ss.getSheetByName('Coupons');
  if (!sheet) return;
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (String(rows[i][0] || '').trim().toUpperCase() === String(code).trim().toUpperCase()) {
      sheet.getRange(i + 1, 7).setValue(Number(rows[i][6] || 0) + 1);
      return;
    }
  }
}
