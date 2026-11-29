/**
 * WMTC race results intake
 * ------------------------
 * Paste this whole file into the results spreadsheet: Extensions → Apps Script → Code.gs.
 * Then run `setup` once from the editor (choose it in the function dropdown, click Run).
 *
 * What it builds:
 *   - A Google Form ("WMTC Race Results") linked to this spreadsheet.
 *   - A "Form Responses" tab (raw form answers; the permanent log, never edited by the script).
 *   - A "Pending Results" tab. Each submission lands here already in Results-column format.
 *     Fix anything you need to, then tick "Approve" and the row moves to the Results tab.
 *   - A WMTC menu in the spreadsheet with manual controls.
 *   - Optional: a monthly GroupMe reminder (see installGroupMeReminder at the bottom).
 *
 * Safe to run `setup` again: it reuses the existing form and replaces its own triggers.
 */

// ---------- Configuration ----------

const TABS = {
  RESULTS: 'Results',
  MEMBERS: 'Memberships',
  PENDING: 'Pending Results',
  RESPONSES: 'Form Responses',
};

// Must match the Results tab header row exactly, in order.
const RESULT_HEADERS = [
  'Race Date', 'First Name', 'Last Name', 'Road/Track', 'Event Distance', 'Event Name',
  'Location', 'Gender', 'Result (HH:MM:SS.MS)', 'Place (optional)', 'Link (optional)',
];
const PENDING_EXTRA_HEADERS = ['Approve', 'Notes', 'Submitted'];
const APPROVE_COL = RESULT_HEADERS.length + 1; // column L

const MEMBERS_HEADER_ROW = 2; // Memberships has a banner row above the headers

// Distance choices (values already used in the Results tab), with miles for a pace sanity check.
const DISTANCES = [
  ['800m', 0.497], ['1500m', 0.932], ['1600m', 0.994], ['1 Mile', 1],
  ['5K', 3.107], ['6K', 3.728], ['8K', 4.971], ['4.3 Mile (Drumstick)', 4.3], ['5 Mile', 5],
  ['10K', 6.214], ['10 Mile', 10], ['25K', 15.534], ['Half Marathon', 13.109],
  ['Marathon', 26.219], ['50K', 31.069], ['50 Mile', 50], ['100K', 62.137], ['OTHER', null],
];

const NOT_LISTED = '— My name isn\'t listed —';

const Q = {
  NAME: 'Your name',
  OTHER_NAME: 'Your full name (only if not listed above)',
  DATE: 'Race date',
  EVENT: 'Race name',
  LOCATION: 'Location',
  TERRAIN: 'Road, track, or trail?',
  DISTANCE: 'Distance',
  TIME: 'Finish time',
  PLACE: 'Overall place (optional)',
  LINK: 'Results link (optional)',
};

const PROPS = PropertiesService.getScriptProperties();

// ---------- One-time setup ----------

function setup() {
  const ss = SpreadsheetApp.getActive();
  if (!ss.getSheetByName(TABS.RESULTS) || !ss.getSheetByName(TABS.MEMBERS)) {
    throw new Error(`Expected tabs "${TABS.RESULTS}" and "${TABS.MEMBERS}" in this spreadsheet.`);
  }
  checkResultsHeaders_(ss);
  const form = getOrCreateForm_(ss);
  ensurePendingTab_(ss);
  refreshNameList();
  installTriggers_(ss);

  const msg = `Setup complete.\n\nShare this form link with the club:\n${form.getPublishedUrl()}\n\n` +
    `Edit the form here:\n${form.getEditUrl()}`;
  Logger.log(msg);
  try { SpreadsheetApp.getUi().alert(msg); } catch (e) { /* run from editor without UI */ }
}

function checkResultsHeaders_(ss) {
  const actual = ss.getSheetByName(TABS.RESULTS)
    .getRange(1, 1, 1, RESULT_HEADERS.length).getDisplayValues()[0];
  const mismatch = RESULT_HEADERS.filter((h, i) => actual[i] !== h);
  if (mismatch.length) {
    throw new Error('Results headers changed; update RESULT_HEADERS in the script. Found: ' + actual.join(' | '));
  }
}

function getOrCreateForm_(ss) {
  const existingId = PROPS.getProperty('FORM_ID');
  if (existingId) {
    try { return FormApp.openById(existingId); } catch (e) { /* deleted; recreate below */ }
  }

  const form = FormApp.create('WMTC Race Results')
    .setDescription('Log a race for the WMTC results page. Takes about a minute. ' +
      'Submissions are reviewed before they appear on wmtcusa.com.')
    .setCollectEmail(false)
    .setAllowResponseEdits(false)
    .setConfirmationMessage('Thanks! Your result will show up on the site once it\'s approved.');

  const nameItem = form.addListItem().setTitle(Q.NAME).setRequired(true);
  nameItem.setChoiceValues([NOT_LISTED]); // filled in by refreshNameList
  form.addTextItem().setTitle(Q.OTHER_NAME);
  form.addDateItem().setTitle(Q.DATE).setRequired(true);
  form.addTextItem().setTitle(Q.EVENT).setHelpText('e.g. Monumental Marathon').setRequired(true);
  form.addTextItem().setTitle(Q.LOCATION).setHelpText('City, ST — e.g. Indianapolis, IN').setRequired(true);
  form.addMultipleChoiceItem().setTitle(Q.TERRAIN)
    .setChoiceValues(['Road', 'Track', 'Trail']).setRequired(true);
  form.addListItem().setTitle(Q.DISTANCE)
    .setChoiceValues(DISTANCES.map(d => d[0])).setRequired(true);
  form.addTextItem().setTitle(Q.TIME)
    .setHelpText('Chip/official time as H:MM:SS or MM:SS — e.g. 2:37:14 or 16:45.3')
    .setRequired(true)
    .setValidation(FormApp.createTextValidation()
      .setHelpText('Use H:MM:SS or MM:SS, e.g. 1:32:10 or 16:45')
      .requireTextMatchesPattern('^\\s*\\d{1,2}(:\\d{1,2}){1,2}(\\.\\d{1,3})?\\s*$')
      .build());
  form.addTextItem().setTitle(Q.PLACE)
    .setValidation(FormApp.createTextValidation().setHelpText('Whole number, e.g. 12')
      .requireWholeNumber().build());
  form.addTextItem().setTitle(Q.LINK)
    .setValidation(FormApp.createTextValidation().setHelpText('Paste a full link starting with http')
      .requireTextIsUrl().build());

  // Link to this spreadsheet; Google creates a new responses tab, which we rename.
  const before = new Set(ss.getSheets().map(s => s.getSheetId()));
  form.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
  SpreadsheetApp.flush();
  const responses = SpreadsheetApp.openById(ss.getId()).getSheets()
    .find(s => !before.has(s.getSheetId()) && s.getFormUrl());
  if (responses && !ss.getSheetByName(TABS.RESPONSES)) responses.setName(TABS.RESPONSES);

  PROPS.setProperty('FORM_ID', form.getId());
  PROPS.setProperty('NAME_ITEM_ID', String(nameItem.getId()));
  return form;
}

function ensurePendingTab_(ss) {
  let sheet = ss.getSheetByName(TABS.PENDING);
  if (sheet) return sheet;
  sheet = ss.insertSheet(TABS.PENDING);
  const headers = RESULT_HEADERS.concat(PENDING_EXTRA_HEADERS);
  sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sheet.setFrozenRows(1);
  // Keep result fields as plain text so they move to Results exactly as shown.
  sheet.getRange(2, 1, sheet.getMaxRows() - 1, RESULT_HEADERS.length).setNumberFormat('@');
  sheet.getRange(2, APPROVE_COL, sheet.getMaxRows() - 1, 1).insertCheckboxes();
  sheet.getRange(1, APPROVE_COL, sheet.getMaxRows(), 1).setBackground('#e6f4ea');
  sheet.autoResizeColumns(1, headers.length);
  return sheet;
}

function installTriggers_(ss) {
  const ours = ['handleFormSubmit', 'handleEdit', 'refreshNameList'];
  ScriptApp.getProjectTriggers()
    .filter(t => ours.includes(t.getHandlerFunction()))
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('handleFormSubmit').forSpreadsheet(ss).onFormSubmit().create();
  ScriptApp.newTrigger('handleEdit').forSpreadsheet(ss).onEdit().create();
  ScriptApp.newTrigger('refreshNameList').timeBased().everyDays(1).atHour(3).create();
}

// ---------- Menu ----------

function onOpen() {
  SpreadsheetApp.getUi().createMenu('WMTC')
    .addItem('Move approved results now', 'moveApprovedResults')
    .addItem('Refresh form name list', 'refreshNameList')
    .addItem('Show form link', 'showFormLink')
    .addSeparator()
    .addItem('Send GroupMe reminder now', 'postMonthlyReminder')
    .addToUi();
}

function showFormLink() {
  const form = FormApp.openById(PROPS.getProperty('FORM_ID'));
  SpreadsheetApp.getUi().alert('Form link:\n' + form.getPublishedUrl());
}

// ---------- Members ----------

function getMembers_() {
  const sheet = SpreadsheetApp.getActive().getSheetByName(TABS.MEMBERS);
  const values = sheet.getDataRange().getDisplayValues();
  const headers = values[MEMBERS_HEADER_ROW - 1];
  const col = name => headers.indexOf(name);
  const [iFirst, iLast, iFull, iGender] = ['First Name', 'Last Name', 'Full Name', 'M/F'].map(col);
  return values.slice(MEMBERS_HEADER_ROW)
    .filter(r => r[iFull] && r[iFull].trim())
    .map(r => ({ first: r[iFirst].trim(), last: r[iLast].trim(), full: r[iFull].trim(), gender: r[iGender].trim() }));
}

/** Rebuilds the name dropdown from the Memberships tab. Runs daily; also in the WMTC menu. */
function refreshNameList() {
  const form = FormApp.openById(PROPS.getProperty('FORM_ID'));
  const item = form.getItemById(Number(PROPS.getProperty('NAME_ITEM_ID'))).asListItem();
  const names = [...new Set(getMembers_().map(m => m.full))].sort((a, b) => a.localeCompare(b));
  item.setChoiceValues(names.concat([NOT_LISTED]));
}

// ---------- Form submission → Pending ----------

function handleFormSubmit(e) {
  const sheet = e.range.getSheet();
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
  const row = e.range.getValues()[0];
  const ans = {};
  headers.forEach((h, i) => { ans[h] = row[i]; });

  const ss = SpreadsheetApp.getActive();
  const tz = ss.getSpreadsheetTimeZone();
  const notes = [];

  // Who
  let first = '', last = '', gender = '';
  const picked = String(ans[Q.NAME] || '').trim();
  if (picked && picked !== NOT_LISTED) {
    const m = getMembers_().find(x => x.full === picked);
    if (m) ({ first, last, gender } = m);
  } else {
    const typed = String(ans[Q.OTHER_NAME] || '').trim().split(/\s+/);
    first = typed.shift() || '';
    last = typed.join(' ');
    notes.push('Not on Memberships tab: add them there (and fill in Gender) before approving');
  }

  // When
  const date = ans[Q.DATE] instanceof Date ? ans[Q.DATE] : new Date(ans[Q.DATE]);
  const dateStr = isNaN(date) ? String(ans[Q.DATE]) : Utilities.formatDate(date, tz, 'MM/dd/yyyy');

  // Result
  const distance = String(ans[Q.DISTANCE] || '');
  const time = normalizeTime_(ans[Q.TIME]);
  if (!time) notes.push('Could not read finish time');
  else notes.push(...paceWarnings_(distance, time));
  if (distance === 'OTHER') notes.push('Distance is OTHER: check the race name/distance');

  const result = [
    dateStr, first, last, ans[Q.TERRAIN], distance, String(ans[Q.EVENT] || '').trim(),
    String(ans[Q.LOCATION] || '').trim(), gender, time || String(ans[Q.TIME]),
    String(ans[Q.PLACE] || '').trim(), String(ans[Q.LINK] || '').trim(),
  ];

  if (isDuplicate_(ss, first, last, dateStr, distance)) notes.push('Possible duplicate: already in Results or Pending');

  const pending = ensurePendingTab_(ss);
  const target = lastRowInColumn_(pending, 1) + 1;
  pending.getRange(target, 1, 1, result.length).setNumberFormat('@').setValues([result.map(String)]);
  pending.getRange(target, APPROVE_COL).insertCheckboxes().uncheck();
  pending.getRange(target, APPROVE_COL + 1, 1, 2)
    .setValues([[notes.join('; '), Utilities.formatDate(new Date(), tz, 'MM/dd/yyyy HH:mm')]]);
  if (notes.length) pending.getRange(target, APPROVE_COL + 1).setBackground('#fce8e6');
}

/** "1:32:10" → "01:32:10.00", "16:45.3" → "00:16:45.30". Returns null if unreadable. */
function normalizeTime_(raw) {
  let s = String(raw || '').trim();
  let frac = '00';
  const dot = s.indexOf('.');
  if (dot >= 0) { frac = (s.slice(dot + 1) + '00').slice(0, 2); s = s.slice(0, dot); }
  const parts = s.split(':').map(Number);
  if (parts.length < 2 || parts.length > 3 || parts.some(n => isNaN(n))) return null;
  while (parts.length < 3) parts.unshift(0);
  const [h, m, sec] = parts;
  if (m > 59 || sec > 59) return null;
  const pad = n => String(n).padStart(2, '0');
  return `${pad(h)}:${pad(m)}:${pad(sec)}.${frac}`;
}

/** Flags times that are implausibly fast/slow, e.g. "2:37" entered for a marathon. */
function paceWarnings_(distance, time) {
  const miles = (DISTANCES.find(d => d[0] === distance) || [])[1];
  if (!miles) return [];
  const [h, m, s] = time.split(':').map(Number);
  const pacePerMile = (h * 3600 + m * 60 + s) / miles; // seconds
  if (pacePerMile < 4 * 60) return ['Time looks too fast for this distance: check H:MM:SS vs MM:SS'];
  if (pacePerMile > 20 * 60) return ['Time looks slow for this distance: double-check'];
  return [];
}

function isDuplicate_(ss, first, last, dateStr, distance) {
  const tz = ss.getSpreadsheetTimeZone();
  const key = (d, f, l, dist) => {
    const date = d instanceof Date ? d : new Date(d);
    const ds = isNaN(date) ? String(d) : Utilities.formatDate(date, tz, 'MM/dd/yyyy');
    return [ds, String(f).trim().toLowerCase(), String(l).trim().toLowerCase(), String(dist).trim()].join('|');
  };
  const want = key(dateStr, first, last, distance);
  return [TABS.RESULTS, TABS.PENDING].some(name => {
    const sh = ss.getSheetByName(name);
    if (!sh || sh.getLastRow() < 2) return false;
    return sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues()
      .some(r => key(r[0], r[1], r[2], r[4]) === want);
  });
}

// ---------- Approve → Results ----------

function handleEdit(e) {
  const sheet = e.range.getSheet();
  if (sheet.getName() !== TABS.PENDING) return;
  const c1 = e.range.getColumn();
  const c2 = c1 + e.range.getNumColumns() - 1;
  if (APPROVE_COL < c1 || APPROVE_COL > c2) return;
  moveApprovedResults();
}

/** Moves every ticked row in Pending to the bottom of Results. Also in the WMTC menu. */
function moveApprovedResults() {
  const lock = LockService.getDocumentLock();
  lock.waitLock(30000);
  try {
    const ss = SpreadsheetApp.getActive();
    const pending = ss.getSheetByName(TABS.PENDING);
    const results = ss.getSheetByName(TABS.RESULTS);
    const last = lastRowInColumn_(pending, 1);
    if (last < 2) return;

    const width = RESULT_HEADERS.length;
    const rows = pending.getRange(2, 1, last - 1, APPROVE_COL).getDisplayValues();
    const approved = rows.map((r, i) => ({ row: i + 2, values: r.slice(0, width), ok: r[APPROVE_COL - 1] === 'TRUE' }))
      .filter(x => x.ok);
    if (!approved.length) return;

    // Write like a person typing into the next empty rows, using the previous row's formatting.
    let target = lastRowInColumn_(results, 1) + 1;
    const formatSource = results.getRange(target - 1, 1, 1, width);
    approved.forEach(x => {
      formatSource.copyFormatToRange(results, 1, width, target, target);
      results.getRange(target, 1, 1, width).setValues([x.values]);
      target++;
    });
    SpreadsheetApp.flush();

    // Delete moved rows bottom-up so row numbers stay valid.
    approved.map(x => x.row).sort((a, b) => b - a).forEach(r => pending.deleteRow(r));
    ss.toast(`Moved ${approved.length} result(s) to ${TABS.RESULTS}.`, 'WMTC');
  } finally {
    lock.releaseLock();
  }
}

function lastRowInColumn_(sheet, col) {
  const values = sheet.getRange(1, col, sheet.getMaxRows(), 1).getDisplayValues();
  for (let i = values.length - 1; i >= 0; i--) if (values[i][0] !== '') return i + 1;
  return 0;
}

// ---------- Monthly GroupMe reminder ----------
// 1. Create a bot at https://dev.groupme.com/bots (choose the WMTC group; leave Callback URL blank).
// 2. In Apps Script: Project Settings → Script Properties → add GROUPME_BOT_ID = <the bot's ID>.
// 3. Run installGroupMeReminder once. It posts on the 1st of each month around 6pm.

function installGroupMeReminder() {
  if (!PROPS.getProperty('GROUPME_BOT_ID')) throw new Error('Add the GROUPME_BOT_ID script property first.');
  ScriptApp.getProjectTriggers()
    .filter(t => t.getHandlerFunction() === 'postMonthlyReminder')
    .forEach(t => ScriptApp.deleteTrigger(t));
  ScriptApp.newTrigger('postMonthlyReminder').timeBased().onMonthDay(1).atHour(18).create();
}

function postMonthlyReminder() {
  const botId = PROPS.getProperty('GROUPME_BOT_ID');
  if (!botId) throw new Error('Add the GROUPME_BOT_ID script property first.');
  const form = FormApp.openById(PROPS.getProperty('FORM_ID'));
  let url = form.getPublishedUrl();
  try { url = form.shortenFormUrl(url); } catch (e) { /* long URL is fine */ }

  const lastMonth = new Date();
  lastMonth.setDate(0); // last day of previous month
  const monthName = Utilities.formatDate(lastMonth, SpreadsheetApp.getActive().getSpreadsheetTimeZone(), 'MMMM');

  const text = `🏃 Raced in ${monthName}? Log your results here so they show up on wmtcusa.com: ${url}`;
  UrlFetchApp.fetch('https://api.groupme.com/v3/bots/post', {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ bot_id: botId, text }),
  });
}
