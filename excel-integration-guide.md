# Excel Integration Guide for Wedding Invitation Data Storage

## 📊 Step-by-Step Excel Sheet Setup

### 🎯 Overview
This guide shows you how to store wedding invitation data (guest wishes, RSVPs, etc.) in Excel sheets using your wedding invitation website.

---

## 📋 Step 1: Prepare Your Excel Sheet

### 1.1 Create Excel File
1. Open Microsoft Excel
2. Create new workbook: `Wedding-Data.xlsx`
3. Rename first sheet to `GuestWishes`

### 1.2 Set Up Column Headers
Create these columns in row 1:

| Column A | Column B | Column C | Column D | Column E | Column F | Column G |
|----------|----------|----------|----------|----------|----------|----------|
| Entry # | Guest Name | Message | Date & Time | Email | Phone | Attendance |

### 1.3 Format Columns
- **Column A**: Number format (1, 2, 3...)
- **Column B**: Text format
- **Column C**: Text format (wrap text enabled)
- **Column D**: Date/Time format
- **Column E**: Text format
- **Column F**: Number format
- **Column G**: Dropdown (Yes/No/Maybe)

---

## 📋 Step 2: Export Data from Website

### 2.1 Access Admin Panel
1. Go to your wedding website
2. Enter admin credentials:
   - Username: `admin`
   - Password: `mahor123`

### 2.2 Export Guest Data
1. Click "Download CSV" button
2. Save file as `wedding-wishes.csv`
3. File contains all guest wishes and messages

### 2.3 CSV Format Example
```csv
Entry,EntryName,Name,Message,Date
1,"Guest Name","John Doe","Congratulations!","25/03/2026, 12:30:45 PM"
2,"Guest Name","Jane Smith","Best wishes!","25/03/2026, 01:15:22 PM"
```

---

## 📋 Step 3: Import CSV to Excel

### 3.1 Open Excel and Import
1. Open your `Wedding-Data.xlsx` file
2. Go to **Data** tab → **Get Data** → **From File** → **From CSV**
3. Select `wedding-wishes.csv` file

### 3.2 Import Settings
1. **File Origin**: UTF-8
2. **Delimiter**: Comma (,)
3. **Data Type Detection**: Based on first 200 rows
4. **Load to**: Table in existing worksheet

### 3.3 Map Columns
Map CSV columns to your Excel columns:

| CSV Column | Excel Column | Action |
|------------|--------------|--------|
| Entry | Column A | Direct mapping |
| EntryName | Column B | Direct mapping |
| Name | Column B | Merge with EntryName |
| Message | Column C | Direct mapping |
| Date | Column D | Format as Date/Time |

---

## 📋 Step 4: Excel Formulas & Automation

### 4.1 Auto-Number Entries
In cell A2, enter:
```excel
=IF(B2<>"", ROW()-1, "")
```
Drag down for all rows.

### 4.2 Date Formatting
In cell D2, enter:
```excel
=IF(E2<>"", TEXT(E2, "dd/mm/yyyy hh:mm:ss AM/PM"), "")
```

### 4.3 Attendance Summary
Create summary section:
```excel
=COUNTIF(G:G, "Yes")     // Confirmed guests
=COUNTIF(G:G, "No")      // Declined guests  
=COUNTIF(G:G, "Maybe")   // Pending responses
```

---

## 📋 Step 5: Data Validation

### 5.1 Dropdown for Attendance
1. Select column G
2. Go to **Data** → **Data Validation**
3. Settings:
   - Allow: List
   - Source: `Yes,No,Maybe`
   - In-cell dropdown: ✓

### 5.2 Email Validation
1. Select column E
2. Data Validation:
   - Allow: Text length
   - Data: between 5 and 50 characters
   - Custom formula: `=ISNUMBER(SEARCH("@",E2))`

### 5.3 Phone Validation
1. Select column F
2. Data Validation:
   - Allow: Text length
   - Data: exactly 10 characters
   - Custom formula: `=ISNUMBER(F2+0)`

---

## 📋 Step 6: Advanced Features

### 6.1 Conditional Formatting
1. **Confirmed Guests**: Green fill for "Yes" in column G
2. **Pending**: Yellow fill for "Maybe"
3. **Declined**: Red fill for "No"

### 6.2 Pivot Table for Analytics
1. Select all data
2. Insert → PivotTable
3. Analyze:
   - Row: Attendance status
   - Values: Count of guests
   - Filter: Date range

### 6.3 Charts & Visualization
1. **Pie Chart**: Attendance breakdown
2. **Line Chart**: Guest responses over time
3. **Bar Chart**: Message sentiment (if categorized)

---

## 📋 Step 7: Automation with Macros

### 7.1 Auto-Import Macro
```vba
Sub ImportGuestData()
    Dim ws As Worksheet
    Set ws = ThisWorkbook.Sheets("GuestWishes")
    
    ' Clear old data (except headers)
    ws.Range("A2:G" & ws.Cells(ws.Rows.Count, 1).End(xlUp).Row).ClearContents
    
    ' Import new CSV
    With ws.QueryTables.Add(Connection:="TEXT;C:\path\to\wedding-wishes.csv", Destination:=ws.Range("A2"))
        .TextFileParseType = xlDelimited
        .TextFileCommaDelimiter = True
        .Refresh BackgroundQuery:=False
    End With
End Sub
```

### 7.2 Auto-Format Macro
```vba
Sub FormatGuestData()
    Dim ws As Worksheet
    Set ws = ThisWorkbook.Sheets("GuestWishes")
    
    ' Auto-fit columns
    ws.Columns.AutoFit
    
    ' Apply formatting
    ws.Range("A1:G1").Font.Bold = True
    ws.Range("A1:G1").Interior.Color = RGB(180, 138, 120)
    
    ' Add borders
    ws.Range("A1:G" & ws.Cells(ws.Rows.Count, 1).End(xlUp).Row).Borders.LineStyle = xlContinuous
End Sub
```

---

## 📋 Step 8: Regular Maintenance

### 8.1 Daily Backup
1. Save copy to cloud storage
2. Name with date: `Wedding-Data-2026-03-25.xlsx`
3. Keep previous 7 days

### 8.2 Weekly Review
1. Check for duplicate entries
2. Verify data quality
3. Update attendance status
4. Generate summary report

### 8.3 Monthly Analytics
1. Response rate trends
2. Guest demographics
3. Message sentiment analysis
4. Catering headcount updates

---

## 🚀 Advanced Excel Integration

### Power Query Integration
1. **Data Refresh**: Auto-refresh from website
2. **Data Cleaning**: Remove duplicates, fix formatting
3. **Data Merging**: Combine multiple sources
4. **Scheduled Refresh**: Update automatically

### Excel Online (Office 365)
1. **Share with Team**: Multiple users can update
2. **Real-time Sync**: Live updates across devices
3. **Mobile Access**: Update on phone/tablet
4. **Cloud Backup**: Automatic OneDrive backup

### Database Integration
For large weddings (500+ guests):
1. **Excel as Frontend**: User-friendly interface
2. **Access/SQL Backend**: Robust data storage
3. **API Integration**: Direct website connection
4. **Automated Reports**: Email summaries

---

## 📞 Support & Troubleshooting

### Common Issues
1. **CSV Import Errors**: Check file encoding (UTF-8)
2. **Date Formatting**: Use consistent date format
3. **Duplicate Entries**: Use conditional formatting to highlight
4. **Formula Errors**: Check cell references and data types

### Quick Fixes
- **Clear Formats**: Home → Clear → Clear Formats
- **Reset Data**: Data → Clear Filters
- **Repair Workbook**: File → Info → Check for Issues
- **Recover Data**: File → Open → Recover Unsaved Workbooks

---

## 📁 File Templates

### Basic Template
- `Wedding-Data-Basic.xlsx`: Simple guest list
- `Wedding-Data-Advanced.xlsx`: With formulas & validation
- `Wedding-Data-Analytics.xlsx`: With charts & pivot tables

### Automation Templates
- `Wedding-Data-Macro.xlsm`: With VBA macros
- `Wedding-Data-Power.xlsx`: Power Query enabled
- `Wedding-Data-Cloud.xlsx`: Office 365 compatible

---

## 🎉 Success Metrics

Track these KPIs:
- **Response Rate**: % of guests who responded
- **Conversion Time**: Average time to respond
- **Data Quality**: % of complete entries
- **Update Frequency**: How often data is refreshed

---

*Last Updated: March 2026*
*Version: 1.0*
*Compatible with: Excel 2016, Excel 365, Excel Online*
