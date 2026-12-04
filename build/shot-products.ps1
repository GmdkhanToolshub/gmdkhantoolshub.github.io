# Takes a real picture of one overview sheet from each Excel product (opened read-only; the files are not changed).
# Output PNGs go to products\shots (private). make-product-shots.py then makes the small web images.
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Windows.Forms, System.Drawing
$out = 'D:\GM_Claude\products\shots'; New-Item -ItemType Directory -Force $out | Out-Null
$map = [ordered]@{
  'freelancer-income-tax-tracker' = @('Freelancer-Income-Tax-Tracker.xlsx', 'Dashboard')
  'hr-attendance-tracker'         = @('HR-Attendance-Leave-Tracker.xlsx', 'Dashboard')
  'inventory-sales-tracker'       = @('Inventory-Sales-Tracker.xlsx', 'Dashboard')
  'invoice-payment-tracker'       = @('Invoice-Payment-Tracker.xlsx', 'Dashboard')
  'pakistan-payroll-tax-workbook' = @('Pakistan-Payroll-Salary-Tax-Workbook.xlsx', 'Summary')
  'budget-planner'                = @('Personal-Budget-Planner.xlsx', 'Dashboard')
  'recruitment-hiring-tracker'    = @('Recruitment-Hiring-Tracker.xlsx', 'Dashboard')
  'sales-leads-pipeline-tracker'  = @('Sales-Leads-Pipeline-Tracker.xlsx', 'Dashboard')
  'sales-target-tracker'          = @('Sales-Target-Run-Rate-Tracker.xlsx', 'Monthly Tracker')
  'team-kpi-scorecard'            = @('Team-KPI-Scorecard.xlsx', 'Summary')
}
$x = New-Object -ComObject Excel.Application
$x.Visible = $true; $x.DisplayAlerts = $false; $x.WindowState = -4143
try {
  foreach ($slug in $map.Keys) {
    $file, $sheet = $map[$slug]
    $wb = $x.Workbooks.Open("D:\GM_Claude\products\$file", 0, $true)
    try {
      $s = $wb.Worksheets.Item($sheet); $s.Activate() | Out-Null; $x.ActiveWindow.DisplayGridlines = $false
      $last = $s.UsedRange; $rows = $last.Row + $last.Rows.Count - 1; $cols = $last.Column + $last.Columns.Count - 1
      # figures and tables only: stop before a chart (charts do not copy cleanly)
      $rows = [math]::Min($rows, 30); $cols = [math]::Min($cols, 12)
      foreach ($c in $s.ChartObjects()) {
        if ($c.TopLeftCell.Column -gt 3) { $cols = [math]::Min($cols, $c.TopLeftCell.Column - 1) } else { $rows = [math]::Min($rows, $c.TopLeftCell.Row - 1) }
      }
      $range = $s.Range($s.Cells.Item(1, 1), $s.Cells.Item($rows, $cols))
      $img = $null
      foreach ($try in 1..4) {
        [System.Windows.Forms.Clipboard]::Clear()
        $range.CopyPicture(1, 2) | Out-Null
        Start-Sleep -Milliseconds 700
        $img = [System.Windows.Forms.Clipboard]::GetImage()
        if ($img) { break }
      }
      if ($img) { $img.Save("$out\$slug.png", [System.Drawing.Imaging.ImageFormat]::Png); "$slug : $sheet $($img.Width)x$($img.Height)" } else { "$slug : NO PICTURE" }
    } finally { $wb.Close($false) }
  }
} finally { $x.Quit(); [void][Runtime.InteropServices.Marshal]::ReleaseComObject($x) }
