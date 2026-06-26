-- Unique Market AI Network Engineer - Production PostgreSQL Schema
-- Database initialization file

-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. COMPANIES & BRANCHES (Multi-Company & Multi-Branch Support)
CREATE TABLE companies (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    zone VARCHAR(50) NOT NULL, -- North, South, East, West, Central
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_company_branch UNIQUE (company_id, name)
);

-- 2. USERS & RBAC (Role-Based Access Control)
CREATE TYPE user_role AS ENUM ('super_admin', 'company_admin', 'technician', 'customer');

CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role user_role NOT NULL DEFAULT 'customer',
    company_id UUID REFERENCES companies(id) ON DELETE SET NULL,
    branch_id UUID REFERENCES branches(id) ON DELETE SET NULL,
    is_two_factor_enabled BOOLEAN DEFAULT FALSE,
    two_factor_secret VARCHAR(100),
    phone VARCHAR(20),
    status VARCHAR(50) DEFAULT 'active', -- active, suspended
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. MONITORING DEVICES (Routers, Switches, CCTV, NVR, DVR, Servers)
CREATE TYPE device_type AS ENUM ('Router', 'Switch', 'Server', 'NVR', 'DVR', 'IP Camera');
CREATE TYPE device_status AS ENUM ('Online', 'Offline', 'Warning');

CREATE TABLE devices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    branch_id UUID NOT NULL REFERENCES branches(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    type device_type NOT NULL,
    ip_address INET NOT NULL UNIQUE,
    mac_address MACADDR NOT NULL UNIQUE,
    status device_status NOT NULL DEFAULT 'Online',
    ping_ms INT DEFAULT 0,
    packet_loss_percentage NUMERIC(5, 2) DEFAULT 0.00,
    latency_ms INT DEFAULT 0,
    bandwidth_rx_tx VARCHAR(100) DEFAULT '0/0', -- e.g. '150/50' Mbps
    brand VARCHAR(100) NOT NULL,
    model VARCHAR(100) NOT NULL,
    vlan_id VARCHAR(50) DEFAULT 'VLAN 1',
    dns_servers VARCHAR(255) DEFAULT '8.8.8.8',
    gateway_address INET,
    firmware_version VARCHAR(50),
    rtsp_url VARCHAR(255),
    channels_config VARCHAR(100), -- Channels details for NVR/DVR
    cpu_utilization INT, -- Server parameters
    ram_utilization INT, -- Server parameters
    storage_utilization VARCHAR(100), -- Server parameters
    last_backup_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for lightning-fast search & telemetry mapping
CREATE INDEX idx_devices_status ON devices(status);
CREATE INDEX idx_devices_type ON devices(type);
CREATE INDEX idx_devices_branch ON devices(branch_id);

-- 4. TICKETS & FIELD TECHNICIANS (CRM / AMC Management)
CREATE TYPE ticket_priority AS ENUM ('Low', 'Medium', 'High', 'Critical');
CREATE TYPE ticket_status AS ENUM ('Open', 'In Progress', 'Resolved');

CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    device_id UUID REFERENCES devices(id) ON DELETE SET NULL,
    branch_id UUID REFERENCES branches(id) ON DELETE CASCADE,
    priority ticket_priority NOT NULL DEFAULT 'Medium',
    status ticket_status NOT NULL DEFAULT 'Open',
    assigned_technician_id UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 5. AMC CONTRACTS (Annual Maintenance Contracts)
CREATE TABLE amc_contracts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    start_date DATE NOT NULL,
    expiry_date DATE NOT NULL,
    coverage_details TEXT NOT NULL,
    annual_cost NUMERIC(12, 2) NOT NULL,
    billing_cycle VARCHAR(50) DEFAULT 'Annual', -- Annual, Semi-Annual, Quarterly
    status VARCHAR(50) DEFAULT 'active', -- active, expired, cancelled
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 6. GST BILLING & INVOICES (Finance & Payment Gateway records)
CREATE TABLE invoices (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    invoice_number VARCHAR(100) NOT NULL UNIQUE,
    company_id UUID NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
    amc_contract_id UUID REFERENCES amc_contracts(id) ON DELETE SET NULL,
    issue_date DATE NOT NULL,
    base_amount NUMERIC(12, 2) NOT NULL,
    gst_percentage NUMERIC(4, 2) DEFAULT 18.00, -- Standard 18% GST on Tech Services
    gst_amount NUMERIC(12, 2) GENERATED ALWAYS AS (base_amount * gst_percentage / 100) STORED,
    total_amount NUMERIC(12, 2) GENERATED ALWAYS AS (base_amount + (base_amount * gst_percentage / 100)) STORED,
    payment_status VARCHAR(50) DEFAULT 'Pending', -- Paid, Pending, Failed
    payment_gateway_txn_id VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 7. AUDIT LOGS & INCIDENT MANAGEMENT (For Security, Remote Repair & AI Automation)
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    category VARCHAR(100) NOT NULL, -- e.g., 'Security', 'Network', 'Automation', 'Repair'
    user_identity VARCHAR(255) DEFAULT 'System', -- Admin email, AI Engine, or user ID
    message TEXT NOT NULL,
    status VARCHAR(50) NOT NULL, -- Success, Failed, Info
    ip_source INET
);

-- Insert demo companies & branches to facilitate bootstrapping
INSERT INTO companies (id, name) VALUES 
('c1111111-1111-1111-1111-111111111111', 'Metro Retail Networks'),
('c2222222-2222-2222-2222-222222222222', 'Apex Manufacturing')
ON CONFLICT (name) DO NOTHING;

INSERT INTO branches (id, company_id, name, city, zone) VALUES 
('b1111111-1111-1111-1111-111111111111', 'c1111111-1111-1111-1111-111111111111', 'Main Headquarters', 'Mumbai', 'West'),
('b2222222-2222-2222-2222-222222222222', 'c1111111-1111-1111-1111-111111111111', 'Central Warehouse', 'Pune', 'West')
ON CONFLICT DO NOTHING;
