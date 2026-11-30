function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents);

    if (sheet.getLastRow() === 0) {
      sheet.appendRow(["آخر تحديث", "الاسم", "ملخص الأوقات", "ملاحظات", "البيانات الخام"]);
    }

    var incomingName = String(data.name || "").trim();
    var normalizedIncoming = incomingName.toLowerCase();
    var rows = sheet.getDataRange().getValues();
    var targetRow = -1;

    // البحث عن الاسم لتحديث إجابته إن وجدت مسبقاً
    for (var i = 1; i < rows.length; i++) {
      var existingName = String(rows[i][1] || "").trim().toLowerCase();
      if (existingName && existingName === normalizedIncoming) {
        targetRow = i + 1;
        break;
      }
    }

    var rowValues = [
      new Date(),
      incomingName,
      data.summary,
      data.notes || "",
      JSON.stringify(data.slots)
    ];

    if (targetRow > 0) {
      sheet.getRange(targetRow, 1, 1, 5).setValues([rowValues]);
    } else {
      sheet.appendRow(rowValues);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: "ok", updated: targetRow > 0 }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ status: "error", message: err.toString() }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet() {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var rows = sheet.getDataRange().getValues();
  var result = [];

  for (var i = 1; i < rows.length; i++) {
    if (!rows[i][1]) continue;
    var parsedSlots = {};
    try {
      parsedSlots = JSON.parse(rows[i][4]);
    } catch (e) {}

    result.push({
      timestamp: rows[i][0],
      name: rows[i][1],
      summary: rows[i][2],
      notes: rows[i][3],
      slots: parsedSlots
    });
  }

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}