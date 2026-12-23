# RBMS Backend Configuration Inspection for Render + Supabase PostgreSQL

## Summary of Current Configuration

Based on my inspection of the codebase, here are the findings:

### 1. Environment Variables Currently Supported

The backend currently reads the following from the environment / `application.yml`:

| Variable | Purpose | Status | Expected Format |
|---|---|---|---|
| `server.port` | HTTP server port | **Optional** (defaults to 8080) | Integer, e.g., 8080 |
| `spring.datasource.url` | JDBC URL for PostgreSQL | **Required** | `jdbc:postgresql://host:port/dbname` |
| `spring.datasource.username` | Database user | **Required** | String, e.g., `rbms` |
| `spring.datasource.password` | Database password | **Required** | String |
| `spring.hibernate.dialect` | Hibernate SQL dialect | **Optional** | `org.hibernate.dialect.PostgreSQLDialect` |
| `spring.jpa.hibernate.ddl-auto` | Auto-DDL mode | **Optional** | `none`, `update`, `create-drop` |
| `spring.flyway.enabled` | Flyway migration execution | **Optional** | `true`/`false` |
| `spring.flyway.baseline-on-startup` | Baseline flyway behavior | **Optional** | `true`/`false` |
| `spring.flyway.validate-on-migrate` | Flyway validation | **Optional** | `true`/`false` |
| `management.endpoints.web.exposure.include` | Actuator endpoints exposed | **Optional** | comma-separated list |
| `cors.allowed-origins` | CORS allowed origins | **Optional** | comma-separated quoted strings |
| `cors.allowed-methods` | CORS allowed methods | **Optional** | comma-separated strings |
| `cors.allowed-headers` | CORS allowed headers | **Optional** | `*` or comma-separated |
| `cors.allow-credentials` | CORS credential allowance | **Optional** | `true`/`false` |
| `security.session.cookie-http-only` | Session cookie HttpOnly flag | **Optional** | `true`/`false` |
| `security.session.cookie-secure` | Session cookie Secure flag (HTTPS) | **Optional** | `true`/`false` |
| `security.session.cookie-same-site` | Session cookie SameSite attribute | **Optional** | `lax`/`strict`/`none` |

### 2. Environment Variable Names Required for Supabase PostgreSQL

To connect to Supabase PostgreSQL, the following variables need to be set:

| Variable | Required Value Format |
|---|---|
| `spring.datasource.url` | `jdbc:postgresql://<project-ref>.supabase.com:5432/postgres` |
| `spring.datasource.username` | Supabase project anonymous user (typically `postgres`) |
| `spring.datasource.password` | Supabase project password from Supabase Dashboard → Settings → API |

**Supabase connection details:**
- Host: `<project-ref>.supabase.com`
- Port: `5432` (direct) or `5432` (pooler)
- Database: `postgres` (default) or `postgres?` for pooler
- SSL: Required for both direct connection and pooler

### 3. JDBC URL Support for Supabase Session Pooler with SSL

**Yes, but requires specific configuration.**

- **Direct connection**: `jdbc:postgresql://<project-ref>.supabase.com:5432/postgres` with `?sslmode=require`
- **Session Pooler**: `jdbc:postgresql://pooler.<project-ref>.supabase.com:5432/postgres` with `?sslmode=require`

**Required JDBC URL format for Supabase:**
```
jdbc:postgresql://pooler.<project-ref>.supabase.com:5432/postgres?sslmode=require
```

Or for direct connection:
```
jdbc:postgresql://<project-ref>.supabase.com:5432/postgres?sslmode=require
```

The `sslmode=require` is essential for Supabase connections. Without it, the connection will fail.

### 4. Flyway Database Connection Usage

**Flyway uses the same database connection as Spring Boot's `datasource`.**

- Flyard configures: `spring.datasource.url`, `spring.datasource.username`, `spring.datasource.password`
- Flyway locations: `db/migration/` directory (V1__, V2__, etc.)
- Flyway will use the same HikariCP datasource connection pool
- No separate flyway URL/password configured — it inherits from the main datasource

### 5. Spring Boot PORT Environment Variable Binding

**Partially correct — needs fix for Render deployment.**

- Current `application.yml`: `server.port: 8080` (hardcoded)
- **Required for Render**: `server.port: ${PORT:8080}` or just `server.port: ${PORT}`
- Render sets the `PORT` environment variable (typically 10000, 8080, or another port)
- Without `${PORT}` binding, the app will always try port 8080, which may conflict on Render

**Fix needed**: Change `server.port: 8080` to `server.port: ${PORT:8080}` in the production profile.

### 6. Production Profile and Activation

**No profile-specific configuration files exist.**

- Currently only `application.yml` (no `application-prod.yml`, `application-dev.yml`, etc.)
- Spring Boot defaults to `default` profile if no `spring.profiles.active` is set
- **To activate a production profile**, set: `spring.profiles.active=prod` (via environment variable or command line)

**No production profile is currently defined or activated.**

### 7. Variables Needed for Session Timeout, Cookie Security, CSRF, and CORS

| Configuration | Variable Name | Current Value | Required for Production | Expected Format |
|---|---|---|---|---|
| **Session timeout** | Not explicitly set in config | Default Spring session timeout (30 minutes) | ✅ Set explicitly | `server.servlet.session.timeout=3600` (seconds) or `session.cookie.max-age` |
| **Cookie HttpOnly** | `security.session.cookie-http-only` | `true` | ✅ Keep `true` | `true`/`false` |
| **Cookie Secure** | `security.session.cookie-secure` | `false` | ✅ Set `true` when using HTTPS | `true`/`false` |
| **Cookie SameSite** | `security.session.cookie-same-site` | `lax` | ✅ Keep `lax` or set `strict` | `lax`/`strict`/`none` |
| **CSRF** | Not explicitly set (defaults) | CSRF enabled, ignoring `/api/**` | ✅ Keep configuration as-is | CSRF token via cookie for API calls |
| **CORS Origins** | `cors.allowed-origins` | `http://localhost:3000,http://localhost:8080` | ✅ Replace with Render URL | Comma-separated quoted strings |
| **CORS Methods** | `cors.allowed-methods` | `GET,POST,PUT,DELETE,PATCH,OPTIONS` | ✅ May need adjustment | Comma-separated strings |
| **CORS Headers** | `cors.allowed-headers` | `*` | ✅ OK for development, restrict for prod | `*` or comma-separated |
| **CORS Credentials** | `cors.allow-credentials` | `true` | ✅ Keep `true` if using cookies | `true`/`false` |

### 8. Missing Production Configuration Before Deployment

The following **must** be implemented before deploying to Render with Supabase PostgreSQL:

| # | Configuration | Action Required |
|---|---|---|
| 1 | **Set `spring.profiles.active=prod`** | Add `SPRING_PROFILES_ACTIVE=prod` environment variable on Render |
| 2 | **Create `application-prod.yml`** | Production profile with Supabase JDBC URL, SSL settings, and adjusted CORS |
| 3 | **Bind `server.port` to Render's `PORT`** | Change to `server.port: ${PORT:8080}` or use external config |
| 4 | **Set Supabase JDBC URL** | `spring.datasource.url=jdbc:postgresql://pooler.<proj>.supabase.com:5432/postgres?sslmode=require` |
| 5 | **Set Supabase credentials** | `spring.datasource.username` and `spring.datasource.password` from Supabase dashboard |
| 6 | **Enable SSL for connection** | Add `sslmode=require` to JDBC URL (already noted above) |
| 7 | **Set cookie-secure to `true`** | `security.session.cookie-secure=true` for HTTPS/production |
| 8 | **Restrict CORS origins** | Replace localhost origins with actual Render URL (e.g., `https://rbms.onrender.com`) |
| 9 | **Set session timeout explicitly** | Add `server.servlet.session.timeout=3600` or similar |
| 10 | **Flyway baseline migration** | Ensure Flyway can baseline against existing Supabase database |

---

## Final Environment Variable Table

Here is the complete table of environment variables with their purpose, status, and expected format:
`
| Environment Variable | Purpose | Required/Optional | Expected Value Format |
|---|---|---|---|
| `server.port` | HTTP server port | Optional | ` ${PORT:8080} ` — Render binds `PORT`, fallback to 8080 |
| `spring.profiles.active` | Active Spring profile | Optional | `prod` (must be set for production config) |
| `spring.datasource.url` | JDBC URL for database | **Required** | `jdbc:postgresql://pooler.<proj>.supabase.com:5432/postgres?sslmode=require` |
| `spring.datasource.username` | Database username | **Required** | Supabase project anon user (e.g., `postgres`) |
| `spring.datasource.password` | Database password | **Required** | Supabase project password from dashboard |
| `spring.hibernate.dialect` | Hibernate SQL dialect | Optional | `org.hibernate.dialect.PostgreSQLDialect` |
| `spring.jpa.hibernate.ddl-auto` | Auto-DDL mode | Optional | `none` (production best practice) |
| `spring.flyway.enabled` | Flyway execution | Optional | `true` |
| `spring.flyway.baseline-on-startup` | Flyway baseline behavior | Optional | `true` |
| `spring.flyway.validate-on-migrate` | Flyway validation | Optional | `true` |
| `management.endpoints.web.exposure.include` | Actuator endpoint exposure | Optional | `health,info` |
| `cors.allowed-origins` | CORS allowed origins | Optional | `https://rbms.onrender.com` (replace localhost) |
| `cors.allowed-methods` | CORS allowed methods | Optional | `GET,POST,PUT,DELETE,PATCH,OPTIONS` |
| `cors.allowed-headers` | CORS allowed headers | Optional | `*` (or restrict in production) |
| `cors.allow-credentials` | CORS credential flag | Optional | `true` |
| `security.session.cookie-http-only` | Session cookie HttpOnly | Optional | `true` |
| `security.session.cookie-secure` | Session cookie Secure (HTTPS) | **Recommended** | `true` (production/HSTS) |
| `security.session.cookie-same-site` | Session cookie SameSite | Optional | `lax` (or `strict`) |
| `server.servlet.session.timeout` | Session timeout in seconds | Optional | `3600` (1 hour) or `1800` (30 min) |

---
*Inspection completed on 2026-12-22. Configuration based on `application.yml` and `SecurityConfig.java`.*
