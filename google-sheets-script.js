// Google Apps Script for Wedding Wishes - Enhanced Version with CORS Support
function doGet(e) {
  return HtmlService.createHtmlOutput("Wedding Wishes API is running! 🎉")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

function doPost(e) {
  // Enable CORS for all requests
  const output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  
  // Add CORS headers
  output.setHeader('Access-Control-Allow-Origin', '*');
  output.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  output.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  try {
    const data = JSON.parse(e.postData.contents);
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Wedding Wishes");
    
    if (!sheet) {
      output.setContent(JSON.stringify({
        status: "error",
        message: "Sheet 'Wedding Wishes' not found"
      }));
      return output;
    }
    
    // Handle different actions
    if (data.action === "append") {
      const result = appendWish(sheet, data.data);
      output.setContent(JSON.stringify(result));
      return output;
    } else if (data.action === "get_all") {
      const result = getAllWishes(sheet);
      output.setContent(JSON.stringify(result));
      return output;
    } else if (data.action === "get_stats") {
      const result = getStats(sheet);
      output.setContent(JSON.stringify(result));
      return output;
    } else if (data.action === "clear_all") {
      const result = clearAll(sheet);
      output.setContent(JSON.stringify(result));
      return output;
    }
    
  } catch (error) {
    output.setContent(JSON.stringify({
      status: "error",
      message: error.toString()
    }));
    return output;
  }
}

function appendWish(sheet, wish) {
  // Validate required fields
  if (!wish.name || !wish.message) {
    const output = ContentService.createTextOutput();
    output.setMimeType(ContentService.MimeType.JSON);
    output.setHeader('Access-Control-Allow-Origin', '*');
    output.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    output.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    output.setContent(JSON.stringify({
      status: "error",
      message: "Name and message are required"
    }));
    return output;
  }
  
  // Get next entry number
  const nextEntry = sheet.getLastRow();
  
  // Append new row with all fields
  sheet.appendRow([
    nextEntry,                           // Entry#
    wish.name || "Unknown",              // Guest Name
    wish.message || "",                  // Message
    new Date().toLocaleString(),         // Date & Time
    wish.email || "",                    // Email
    wish.phone || "",                    // Phone
    wish.attendance || "",               // Attendance
    wish.notes || ""                     // Notes
  ]);
  
  // Send email notification (optional)
  try {
    sendEmailNotification(wish);
  } catch(e) {
    // Email notification failed, but data was saved
    Logger.log("Email notification failed: " + e.toString());
  }
  
  const output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  output.setHeader('Access-Control-Allow-Origin', '*');
  output.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  output.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  output.setContent(JSON.stringify({
    status: "success",
    message: "Wish added successfully",
    entry: nextEntry
  }));
  return output;
}

function getAllWishes(sheet) {
  const data = sheet.getDataRange().getValues();
  const wishes = [];
  
  // Skip header row (start from index 1)
  for (let i = 1; i < data.length; i++) {
    if (data[i][0]) { // Only include rows with entry number
      wishes.push({
        entry: data[i][0],
        name: data[i][1],
        message: data[i][2],
        date: data[i][3],
        email: data[i][4],
        phone: data[i][5],
        attendance: data[i][6],
        notes: data[i][7]
      });
    }
  }
  
  const output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  output.setHeader('Access-Control-Allow-Origin', '*');
  output.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  output.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  output.setContent(JSON.stringify({
    status: "success",
    wishes: wishes.reverse() // Latest first
  }));
  return output;
}

function getStats(sheet) {
  const data = sheet.getDataRange().getValues();
  let total = 0;
  let confirmed = 0;
  let pending = 0;
  let declined = 0;
  
  for (let i = 1; i < data.length; i++) {
    if (data[i][0]) { // Only count rows with entry number
      total++;
      const attendance = (data[i][6] || "").toLowerCase();
      if (attendance === "yes") confirmed++;
      else if (attendance === "no") declined++;
      else pending++;
    }
  }
  
  const output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  output.setHeader('Access-Control-Allow-Origin', '*');
  output.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  output.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  output.setContent(JSON.stringify({
    status: "success",
    stats: {
      total: total,
      confirmed: confirmed,
      pending: pending,
      declined: declined
    }
  }));
  return output;
}

function clearAll(sheet) {
  const range = sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn());
  range.clearContent();
  
  const output = ContentService.createTextOutput();
  output.setMimeType(ContentService.MimeType.JSON);
  output.setHeader('Access-Control-Allow-Origin', '*');
  output.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  output.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  output.setContent(JSON.stringify({
    status: "success",
    message: "All data cleared"
  }));
  return output;
}

function sendEmailNotification(wish) {
  // Only send if email is configured
  const adminEmail = "your-email@gmail.com"; // Change this to your email
  
  if (adminEmail !== "your-email@gmail.com") {
    MailApp.sendEmail({
      to: adminEmail,
      subject: "🎉 New Wedding Wish from " + wish.name,
      body: `New wedding wish received:\n\n` +
            `Name: ${wish.name}\n` +
            `Message: ${wish.message}\n` +
            `Email: ${wish.email || 'Not provided'}\n` +
            `Phone: ${wish.phone || 'Not provided'}\n` +
            `Attendance: ${wish.attendance || 'Not specified'}\n` +
            `Date: ${new Date().toLocaleString()}\n\n` +
            `View all wishes: ${SpreadsheetApp.getActiveSpreadsheet().getUrl()}`
    });
  }
}
