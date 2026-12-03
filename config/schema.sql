-- ====================================================================
-- CallingBot Production Database Schema (Microsoft SQL Server 2019/2022)
-- Database: vidyavision
-- All tables use the 'calling_bot_' prefix to avoid conflicts with
-- existing client tables in shared SQL Server instances.
-- ====================================================================

-- 1. Create Database if not exists
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = N'vidyavision')
BEGIN
    CREATE DATABASE [vidyavision];
END
GO

USE [vidyavision];
GO

-- 2. Table: calling_bot_users (Authentication & RBAC)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='calling_bot_users' AND xtype='U')
BEGIN
    CREATE TABLE calling_bot_users (
        id VARCHAR(64) PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        role VARCHAR(32) NOT NULL DEFAULT 'counselor',
        permissions NVARCHAR(MAX) NOT NULL DEFAULT '{}',
        status VARCHAR(32) NOT NULL DEFAULT 'active',
        created_at DATETIMEOFFSET DEFAULT SYSDATETIMEOFFSET(),
        updated_at DATETIMEOFFSET DEFAULT SYSDATETIMEOFFSET()
    );
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_cb_users_email' AND object_id = OBJECT_ID('calling_bot_users'))
BEGIN
    CREATE INDEX idx_cb_users_email ON calling_bot_users(email);
END
GO

-- Seed Default Super Admin: admin@vidyavision.com / VidyaVision@2026
IF NOT EXISTS (SELECT 1 FROM calling_bot_users WHERE email = 'admin@vidyavision.com')
BEGIN
    INSERT INTO calling_bot_users (id, email, password_hash, name, role, permissions, status)
    VALUES (
        'admin_super_01',
        'admin@vidyavision.com',
        '$2b$10$q5wGS7Tl35DkqeWpba1vr.8cpXu5VkmKzA1sX7hEk8xUkYhn4h2v6',
        'System Admin',
        'admin',
        '{"canStartStopCampaigns":true,"canUploadLeads":true,"canManageColleges":true,"canExportData":true,"canViewReports":true,"canViewTranscripts":true,"canAddNotes":true}',
        'active'
    );
END
GO

-- 3. Table: calling_bot_colleges (Universities, Bots, Courses)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='calling_bot_colleges' AND xtype='U')
BEGIN
    CREATE TABLE calling_bot_colleges (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        place VARCHAR(255) DEFAULT 'India',
        agent_id INT,
        languages VARCHAR(255) DEFAULT 'English, Hindi',
        courses NVARCHAR(MAX) DEFAULT '[]',
        status VARCHAR(32) DEFAULT 'active',
        website_url VARCHAR(512),
        description NVARCHAR(MAX),
        counselor_phone VARCHAR(50) DEFAULT '+91 98765 43210',
        created_at DATETIMEOFFSET DEFAULT SYSDATETIMEOFFSET(),
        updated_at DATETIMEOFFSET DEFAULT SYSDATETIMEOFFSET()
    );
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_cb_colleges_agent_id' AND object_id = OBJECT_ID('calling_bot_colleges'))
BEGIN
    CREATE INDEX idx_cb_colleges_agent_id ON calling_bot_colleges(agent_id);
END
GO

-- 4. Table: calling_bot_campaigns (Sequential Dialing Campaigns)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='calling_bot_campaigns' AND xtype='U')
BEGIN
    CREATE TABLE calling_bot_campaigns (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        university_id VARCHAR(64),
        university_name VARCHAR(255),
        college_place VARCHAR(255),
        course VARCHAR(255),
        agent_id INT,
        status VARCHAR(32) NOT NULL DEFAULT 'queued',
        total_count INT DEFAULT 0,
        completed_count INT DEFAULT 0,
        answered_count INT DEFAULT 0,
        unanswered_count INT DEFAULT 0,
        dispatch_error_count INT DEFAULT 0,
        delay_seconds INT DEFAULT 2,
        end_mode VARCHAR(32) DEFAULT 'none',
        max_duration_minutes INT,
        transfer_enabled BIT DEFAULT 0,
        counselor_phone VARCHAR(50) DEFAULT '+91 98765 43210',
        transfer_condition NVARCHAR(MAX),
        transfer_message NVARCHAR(MAX),
        scheduled_start_time DATETIMEOFFSET,
        started_at DATETIMEOFFSET,
        completed_at DATETIMEOFFSET,
        canceled_at DATETIMEOFFSET,
        paused_at DATETIMEOFFSET,
        stopped_reason NVARCHAR(MAX),
        created_at DATETIMEOFFSET DEFAULT SYSDATETIMEOFFSET(),
        updated_at DATETIMEOFFSET DEFAULT SYSDATETIMEOFFSET()
    );
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_cb_campaigns_status' AND object_id = OBJECT_ID('calling_bot_campaigns'))
BEGIN
    CREATE INDEX idx_cb_campaigns_status ON calling_bot_campaigns(status);
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_cb_campaigns_created' AND object_id = OBJECT_ID('calling_bot_campaigns'))
BEGIN
    CREATE INDEX idx_cb_campaigns_created ON calling_bot_campaigns(created_at DESC);
END
GO

-- 5. Table: calling_bot_campaign_contacts (Sequential Dialing Contacts)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='calling_bot_campaign_contacts' AND xtype='U')
BEGIN
    CREATE TABLE calling_bot_campaign_contacts (
        id VARCHAR(128) PRIMARY KEY,
        campaign_id VARCHAR(64) REFERENCES calling_bot_campaigns(id) ON DELETE CASCADE,
        phone VARCHAR(32) NOT NULL,
        formatted_phone VARCHAR(32) NOT NULL,
        name VARCHAR(255),
        university_id VARCHAR(64),
        university_name VARCHAR(255),
        course VARCHAR(255),
        program VARCHAR(255),
        email VARCHAR(255),
        state VARCHAR(128),
        district VARCHAR(128),
        status VARCHAR(32) DEFAULT 'queued',
        call_outcome VARCHAR(128) DEFAULT 'Pending',
        call_duration VARCHAR(32) DEFAULT N'-',
        retry_count INT DEFAULT 0,
        reason NVARCHAR(MAX),
        extra_fields NVARCHAR(MAX) DEFAULT '{}',
        [timestamp] DATETIMEOFFSET DEFAULT SYSDATETIMEOFFSET(),
        updated_at DATETIMEOFFSET DEFAULT SYSDATETIMEOFFSET()
    );
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_cb_camp_contacts_camp' AND object_id = OBJECT_ID('calling_bot_campaign_contacts'))
BEGIN
    CREATE INDEX idx_cb_camp_contacts_camp ON calling_bot_campaign_contacts(campaign_id);
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_cb_camp_contacts_phone' AND object_id = OBJECT_ID('calling_bot_campaign_contacts'))
BEGIN
    CREATE INDEX idx_cb_camp_contacts_phone ON calling_bot_campaign_contacts(phone);
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_cb_camp_contacts_status' AND object_id = OBJECT_ID('calling_bot_campaign_contacts'))
BEGIN
    CREATE INDEX idx_cb_camp_contacts_status ON calling_bot_campaign_contacts(status);
END
GO

-- 6. Table: calling_bot_call_records (Master Call Logs)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='calling_bot_call_records' AND xtype='U')
BEGIN
    CREATE TABLE calling_bot_call_records (
        id VARCHAR(128) PRIMARY KEY,
        contact_number VARCHAR(32) NOT NULL,
        clean_phone VARCHAR(16) NOT NULL,
        student_name VARCHAR(255),
        call_date VARCHAR(64),
        call_duration VARCHAR(32),
        duration_seconds INT DEFAULT 0,
        call_status VARCHAR(64),
        lead_status VARCHAR(128),
        student_interest VARCHAR(32),
        sentiment VARCHAR(64),
        counselor_followup VARCHAR(16) DEFAULT 'No',
        call_transferred VARCHAR(16) DEFAULT 'No',
        admission_timeline VARCHAR(128),
        entrance_exam VARCHAR(128),
        graduation_status VARCHAR(128),
        preferred_city VARCHAR(128),
        preferred_state VARCHAR(128),
        preferred_university VARCHAR(255),
        target_course VARCHAR(255),
        recording_url NVARCHAR(MAX),
        summary NVARCHAR(MAX),
        transcript NVARCHAR(MAX),
        raw_fields NVARCHAR(MAX) DEFAULT '{}',
        extracted_variables NVARCHAR(MAX) DEFAULT '{}',
        source VARCHAR(32) DEFAULT 'google_sheets',
        created_at DATETIMEOFFSET DEFAULT SYSDATETIMEOFFSET(),
        updated_at DATETIMEOFFSET DEFAULT SYSDATETIMEOFFSET()
    );
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_cb_call_records_unique' AND object_id = OBJECT_ID('calling_bot_call_records'))
BEGIN
    CREATE UNIQUE INDEX idx_cb_call_records_unique ON calling_bot_call_records(clean_phone, call_date);
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_cb_call_records_clean_phone' AND object_id = OBJECT_ID('calling_bot_call_records'))
BEGIN
    CREATE INDEX idx_cb_call_records_clean_phone ON calling_bot_call_records(clean_phone);
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_cb_call_records_created' AND object_id = OBJECT_ID('calling_bot_call_records'))
BEGIN
    CREATE INDEX idx_cb_call_records_created ON calling_bot_call_records(created_at DESC);
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_cb_call_records_lead_status' AND object_id = OBJECT_ID('calling_bot_call_records'))
BEGIN
    CREATE INDEX idx_cb_call_records_lead_status ON calling_bot_call_records(lead_status);
END
GO

-- 7. Table: calling_bot_webhook_events (Audit Log)
IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='calling_bot_webhook_events' AND xtype='U')
BEGIN
    CREATE TABLE calling_bot_webhook_events (
        id BIGINT IDENTITY(1,1) PRIMARY KEY,
        source VARCHAR(32) NOT NULL,
        payload NVARCHAR(MAX) NOT NULL,
        status VARCHAR(32) DEFAULT 'processed',
        error_message NVARCHAR(MAX),
        created_at DATETIMEOFFSET DEFAULT SYSDATETIMEOFFSET()
    );
END
GO

IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name='idx_cb_webhook_events_status' AND object_id = OBJECT_ID('calling_bot_webhook_events'))
BEGIN
    CREATE INDEX idx_cb_webhook_events_status ON calling_bot_webhook_events(status);
END
GO
