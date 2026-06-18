$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$dbPath = Join-Path $root "mongodb-data"
$logDir = Join-Path $root "mongodb-logs"
$logPath = Join-Path $logDir "mongod.log"
$mongod = "C:\Program Files\MongoDB\Server\8.0\bin\mongod.exe"

New-Item -ItemType Directory -Force -Path $dbPath | Out-Null
New-Item -ItemType Directory -Force -Path $logDir | Out-Null

Start-Process -FilePath $mongod `
  -ArgumentList "--dbpath", $dbPath, "--logpath", $logPath, "--bind_ip", "127.0.0.1", "--port", "27017" `
  -WindowStyle Hidden

Write-Host "MongoDB started on mongodb://127.0.0.1:27017"
