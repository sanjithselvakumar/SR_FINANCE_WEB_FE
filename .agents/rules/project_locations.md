# Project Structure and Directory Locations Rule

## Strict Path Constraints
In this project, the Frontend and Backend folder locations are permanently fixed:

1. **Frontend (FE) Location**:
   - Path: `D:\PERSONAL\SR_FINANCE\SR_FINANCE_WEB\SR_FINANCE_WEB_FE`
   - Purpose: React / Vite Web Application frontend.
   - Dev Server: Runs via `npm run dev` in this directory (port 5173).

2. **Backend (BE) Location**:
   - Path: `C:\xampp\htdocs\SR_FINANCE_WEB_BE`
   - Purpose: Live PHP Apache/MySQL backend served by XAMPP (port 80).
   - Mirror / Repository Backup Path: `D:\PERSONAL\SR_FINANCE\SR_FINANCE_WEB\SR_FINANCE_WEB_BE`
   - Whenever backend code is modified in `C:\xampp\htdocs\SR_FINANCE_WEB_BE`, it must always be mirrored/synchronized to `D:\PERSONAL\SR_FINANCE\SR_FINANCE_WEB\SR_FINANCE_WEB_BE`.

## Strict Behavioral Rule
- **NEVER** change, move, rename, or edit these project folder locations.
- **NEVER** create alternative project roots or relocate backend/frontend code elsewhere.
