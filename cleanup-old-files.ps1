# يمسح الملفات القديمة اللي اتبدّلت بالتصميم الجديد (كلها مش مستورَدة من أي حته).
# التشغيل من فولدر المشروع:  powershell -ExecutionPolicy Bypass -File .\cleanup-old-files.ps1
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$files = @(
  "src/components/payments/PartnerPicker.tsx",
  "src/components/payments/PaymentDetailsFields.tsx",
  "src/components/payments/PaymentReview.tsx",
  "src/components/payments/StepIndicator.tsx",
  "src/models/payment-draft.model.ts",
  "src/components/dashboard/QuickActions.tsx",
  "src/components/dashboard/MonthSummaryCard.tsx",
  "src/components/dashboard/AttentionCard.tsx",
  "src/components/dashboard/PartnersCard.tsx",
  "src/components/dashboard/WelcomeHeader.tsx",
  "src/components/dashboard/BalancesCard.tsx",
  "src/components/dashboard/BankDetailsCard.tsx",
  "src/components/dashboard/RecentActivityCard.tsx",
  "src/models/dashboard-stats.model.ts",
  "src/types/dashboard.types.ts",
  "src/components/administration/BankAccountsTab.tsx",
  "src/components/administration/SettingsTab.tsx",
  "src/components/administration/ProfileTab.tsx"
)
$deleted = 0
foreach ($f in $files) {
  $p = Join-Path $root $f
  if (Test-Path -LiteralPath $p) {
    Remove-Item -LiteralPath $p -Force
    Write-Host "deleted  $f"
    $deleted++
  } else {
    Write-Host "skipped  $f (not found)"
  }
}
Write-Host "`nDone. $deleted file(s) deleted."
