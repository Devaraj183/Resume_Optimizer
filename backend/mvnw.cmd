@echo off
setlocal
rem ------------------------------------------------------------
rem Maven Wrapper for Windows
rem ------------------------------------------------------------
rem This script forwards Maven commands to the Maven Wrapper JAR.
rem Usage: mvnw.cmd [options]

set "SCRIPT_DIR=%~dp0"
set "WRAPPER_JAR=%SCRIPT_DIR%.mvn\wrapper\maven-wrapper.jar"
set "MVNW_PROPERTIES=%SCRIPT_DIR%.mvn\wrapper\maven-wrapper.properties"

if not exist "%MVNW_PROPERTIES%" (
  echo Maven wrapper properties not found.
  exit /b 1
)

for /f "tokens=1,* delims==" %%A in ('findstr "^distributionUrl=" "%MVNW_PROPERTIES%"') do set "DISTRIBUTION_URL=%%B"

rem Determine Maven home directory
set "MAVEN_HOME=%SCRIPT_DIR%.m2\wrapper\dists\%DISTRIBUTION_URL:~0,-4%"

if not exist "%MAVEN_HOME%" (
  echo Downloading Maven from %DISTRIBUTION_URL% ...
  mkdir "%SCRIPT_DIR%.m2\wrapper\dists" 2>nul
  powershell -Command "(New-Object System.Net.WebClient).DownloadFile('%DISTRIBUTION_URL%', '%SCRIPT_DIR%.m2\wrapper\dists\maven.zip')"
  powershell -Command "Expand-Archive -Path '%SCRIPT_DIR%.m2\wrapper\dists\maven.zip' -DestinationPath '%SCRIPT_DIR%.m2\wrapper\dists' -Force"
  del "%SCRIPT_DIR%.m2\wrapper\dists\maven.zip"
)

"%MAVEN_HOME%\bin\mvn" %*
endlocal
