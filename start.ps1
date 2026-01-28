$env:PATH = "C:\Program Files\nodejs;" + $env:PATH
Write-Host "Node.js Path added to session."
Write-Host "Installing dependencies..."
npm install
if ($?) {
    Write-Host "Starting development server..."
    npm run dev
} else {
    Write-Host "Error installing dependencies. Please check your internet connection or Node.js installation."
}
