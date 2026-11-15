# Clinic Archive - Tablet-First Medical Archive System

**Clinic Archive** is a specialized, tablet-first medical patient archive application built for physicians to organize patient records, clinical consultation histories, and high-resolution prescription images.

---

## 1. System Architecture & Responsibilities

The system follows Clean Architecture principles with complete decoupling between domain models, infrastructure/persistence, API presentation, and the tablet frontend.

```
ClinicArchive/
│
├── frontend/                          # Tablet-First React + TypeScript + Capacitor Client
│   ├── src/
│   │   ├── assets/                    # Static branding, icons, and media
│   │   ├── components/                # Modular, touch-friendly UI components
│   │   │   ├── common/                # Reusable UI primitives (buttons, modals, dialogs, badges)
│   │   │   ├── layout/                # Persistent sidebar (landscape), drawer (portrait), header
│   │   │   ├── patients/              # Patient search, cards, details components
│   │   │   ├── visits/                # Visit timeline, lightbox zoom viewer
│   │   │   └── dashboard/             # Statistics cards, recent activity components
│   │   ├── pages/                     # Dedicated views mapped to tablet application routes
│   │   │   ├── Login/                 # Doctor authentication page
│   │   │   ├── Dashboard/             # Main archive statistics and quick actions
│   │   │   ├── Patients/              # Patient directory with full-text search
│   │   │   ├── PatientProfile/        # Patient file and chronological visit timeline
│   │   │   ├── AddPatient/            # Patient intake form with auto-code generation
│   │   │   ├── AddVisit/              # Consultation recording with camera/gallery image picker
│   │   │   ├── VisitDetails/          # Consultation review and multi-image zoom lightbox
│   │   │   └── Settings/              # Doctor account info, password reset, storage status
│   │   ├── services/                  # Axios HTTP client with JWT interceptor & API endpoints
│   │   ├── hooks/                     # Custom React hooks (tablet orientation, touch, camera)
│   │   ├── context/                   # Global state providers (AuthContext, PatientContext)
│   │   ├── types/                     # Shared TypeScript data contracts
│   │   ├── utils/                     # Formatting, date helpers, image compressors
│   │   ├── App.tsx                    # Route definitions and authentication gate
│   │   └── main.tsx                   # React root entry point
│   ├── capacitor.config.ts            # Capacitor native Android configuration
│   └── package.json                   # Dependencies (React 19, Tailwind v4, Capacitor, Axios)
│
├── backend/                           # ASP.NET Core 9 Web API (.NET 9.0)
│   ├── ClinicArchive.Core/            # Domain Layer
│   │   ├── Entities/                  # Patient, Visit, VisitAttachment, ApplicationUser
│   │   └── Interfaces/                # IFileStorageService, ICurrentUserService, Repositories
│   ├── ClinicArchive.Infrastructure/  # Data Access & External Services Layer
│   │   ├── Data/                      # ApplicationDbContext (IdentityDbContext)
│   │   │   ├── Configurations/        # Fluent API entity configurations & indexes
│   │   │   ├── Migrations/            # EF Core SQL Server database migrations
│   │   │   └── DbInitializer.cs       # Automatic DB migration & Doctor account seeder
│   │   └── Services/                  # LocalPrivateFileStorageService (secure private storage)
│   ├── ClinicArchive.API/             # Presentation / Web API Layer
│   │   ├── Controllers/               # RESTful API controllers (Auth, Patients, Visits, etc.)
│   │   ├── Middleware/                # Centralized Exception Handling Middleware
│   │   ├── Services/                  # CurrentUserService (IHttpContextAccessor wrapper)
│   │   ├── appsettings.json           # SQL Server Express connection string, JWT, storage paths
│   │   └── Program.cs                 # ASP.NET Core pipeline, DI registration, CORS, Swagger
│   ├── ClinicArchive.sln              # Visual Studio solution file
│   └── ClinicArchive.slnx             # Modern .NET solution file
│
└── README.md                          # Project documentation and sprint roadmap
```

---

## 2. Layer Responsibilities

### `ClinicArchive.Core` (Domain Layer)
- Pure business models and entities without external database framework coupling.
- **Entities:**
  - `ApplicationUser`: Extends ASP.NET Core `IdentityUser` with full doctor profile data (`FullName`, `Title`, `CreatedAt`, `IsActive`).
  - `Patient`: Patient demographic records, unique `PatientCode` index, phone number, and soft-delete/archival state (`IsArchived`).
  - `Visit`: Consultation records linked to a patient and doctor, storing consultation timestamps, diagnosis notes, and attachments.
  - `VisitAttachment`: Prescription image metadata (`StoredFileName`, `OriginalFileName`, `ContentType`, `FileSize`, `StorageKey`, `UploadedAt`).
- **Interfaces:** Defines contracts for private file storage (`IFileStorageService`) and ambient user identity (`ICurrentUserService`).

### `ClinicArchive.Infrastructure` (Data Access & Storage Layer)
- Implements data persistence using **Entity Framework Core 9** and **SQL Server Express**.
- Manages `ApplicationDbContext` inheriting from `IdentityDbContext<ApplicationUser>`.
- Configures indexes, foreign keys, and cascading behaviors using Fluent API in `Configurations/`.
- **Private Prescription Storage (`LocalPrivateFileStorageService`):**
  - Stored outside the public web root (`PrivateStorage/Prescriptions`).
  - Generates secure GUID-based server-side filenames to protect confidentiality.
  - Mitigates path traversal risks and organizes files by subdirectories (`yyyyMM`).
- **Database Initializer (`DbInitializer`):**
  - Runs pending EF Core migrations automatically on startup.
  - Seeds the initial `"Doctor"` role and default physician account (`doctor@clinicarchive.com` / `Doctor123!`).

### `ClinicArchive.API` (Presentation Layer)
- Exposes secure RESTful endpoints over HTTPS.
- Configured with **JWT Bearer Authentication** and **ASP.NET Core Identity**.
- Centralized exception handling via `ExceptionHandlingMiddleware`.
- Interactive OpenAPI/Swagger documentation with Bearer security definitions.
- CORS policy configured for Capacitor Android (`capacitor://localhost`, `http://localhost`) and local tablet development (`http://localhost:5173`).

### `frontend` (Tablet Client)
- Built with **React 19**, **TypeScript**, **Vite**, and **Tailwind CSS v4**.
- **Tablet-First UI/UX:**
  - Responsive design optimized for both landscape (persistent 72-unit sidebar) and portrait orientations (touch-friendly collapsible drawer).
  - Calm healthcare color palette (clean white backgrounds, soft blues `#0284c7`, and teal accents `#0d9488`).
  - Minimum 48px touch targets for rapid, comfortable operation during patient consultations.
- **Capacitor Integration:** Scaffolds native camera and gallery plugins for prescription scanning and direct APK packaging.

---

## 3. Database Schema Overview (Sprint 1)

The database `ClinicArchiveDb` has been created and verified on SQL Server Express with the following tables:

| Table Name | Description | Key Indexes |
|---|---|---|
| `AspNetUsers` | Doctor credentials and profile | `EmailIndex`, `UserNameIndex` |
| `AspNetRoles` | Identity roles (`Doctor`) | `RoleNameIndex` |
| `AspNetUserRoles` | User-to-role mappings | Composite `(UserId, RoleId)` |
| `Patients` | Registered patient records | Unique `IX_Patients_PatientCode`, `IX_Patients_FullName`, `IX_Patients_PhoneNumber`, `IX_Patients_IsArchived` |
| `Visits` | Clinical consultations | `IX_Visits_PatientId`, `IX_Visits_VisitDate`, `IX_Visits_CreatedByUserId` |
| `VisitAttachments` | Prescription images metadata | `IX_VisitAttachments_VisitId` |

---

## 4. Default Credentials (Seeded)

- **Doctor Email:** `doctor@clinicarchive.com`
- **Password:** `Doctor123!`
- **Role:** `Doctor`

---

## 5. Development Roadmap

- **Sprint 1 (Completed):** Project setup, clean architecture, database entities, EF Core migrations on SQL Server Express, secure private storage service, tablet-first frontend layout, and routing.
- **Sprint 2 (Next):** Authentication flow (JWT endpoints, login UI connection) and complete Patient Management (CRUD, search, pagination, validation).
- **Sprint 3:** Visit Management, Capacitor Camera/Gallery integration, image upload pipeline with compression, and full-screen zoomable lightbox image viewer.
- **Sprint 4:** Dashboard summary API and metrics, UI polishing, Android Capacitor build, testing, and signed Release APK generation.
