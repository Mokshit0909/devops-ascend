$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot
function Invoke-CheckedCommand {
    param([string] $Program, [string[]] $Arguments)
    & $Program @Arguments
    if ($LASTEXITCODE -ne 0) { throw "$Program failed. Stopping without any force push." }
}
Get-Command git, gh | Out-Null
gh auth status
if ($LASTEXITCODE -ne 0) { Invoke-CheckedCommand gh @('auth','login','--hostname','github.com','--web','--git-protocol','https') }
$owner = gh api user --jq .login
if ($owner -ne 'Mokshit0909') { throw "Switch GitHub CLI to Mokshit0909 before continuing." }
if (-not (Test-Path .git)) {
    Invoke-CheckedCommand git @('init','-b','main')
    Invoke-CheckedCommand git @('add','--','app','tests','supabase','.github','.gitignore','.env.example','package.json','package-lock.json','next.config.mjs','postcss.config.mjs','tsconfig.json','README.md','publish.ps1')
    Invoke-CheckedCommand git @('commit','-m','Build DevOps Ascend 2.0 with 90 labs and community features')
}
if (git remote) { throw 'Remote already configured. Check git remote -v before retrying.' }
Invoke-CheckedCommand gh @('repo','create','Mokshit0909/devops-ascend','--public','--source=.','--remote=origin','--push')
Invoke-CheckedCommand gh @('repo','view','Mokshit0909/devops-ascend','--json','url,visibility')
