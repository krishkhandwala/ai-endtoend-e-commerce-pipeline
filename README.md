# COMMERCEOS — Agentic Commerce & AI Operations Platform

A production-grade, end-to-end replication of **COMMERCEOS (`COMMERCEOS.si`)** — an Agentic Commerce & AI Operations OS built for D2C brands, distributors, and quick-commerce teams across India, GCC, and Southeast Asia.

## Core Modules

1. **Operations Hub (`/dashboard`)**: Live executive telemetry, AI savings generated, pending Human-in-the-Loop (HITL) approvals, O2C claimable discrepancies, OOS ad spend at risk, and real-time immutable audit feed.
2. **Order-to-Cash Automation (`/order-to-cash`)**: AI Purchase Order (PO) parser & ingestion for Blinkit, Zepto, Swiggy Instamart, Amazon, and Flipkart; 3-way matching (PO → GRN → Invoice → Payout); discrepancy detection; and ERP voucher sync (Tally Prime, SAP B1, Zoho Books).
3. **COMMERCEOS Ads & Q-Commerce Intelligence (`/ads-intelligence`)**: Live dark-store pincode availability monitoring, OOS Ad-Guard (pauses ad spend when stock drops below threshold), competitor pricing, buy-box ownership, and share-of-search tracking.
4. **AI Agents & SOP Studio (`/agents`)**: 5 autonomous agents (`PO-Parser`, `3-Way Reconciliation & Claims`, `OOS Ad-Guard`, `Competitor Price & Share-of-Search`, `Courier NDR & RTO Prevention`) with codified step-by-step SOPs, on-demand execution, and pause/resume controls.
5. **Human-in-the-Loop Governance (`/approvals`)**: Every financial or customer-facing agent action pauses for explicit human confirmation. Approving executes the downstream mutation (pausing ads, raising claims, syncing ERP) and writes to the immutable audit trail.
6. **Existing Stack Connectors (`/integrations`)**: Least-privilege connectors for Tally Prime, SAP Business One, Shopify Plus, Unicommerce, Blinkit, Zepto, Amazon Seller Central, WhatsApp Business, Google Sheets, and Zoho Books.
7. **Immutable Audit Trail (`/audit-log`)**: Filterable attribution log of every `AGENT`, `HUMAN`, and `SYSTEM` action.
8. **AI Operations Copilot (`/copilot`)**: Conversational assistant querying live Prisma database telemetry (works out-of-the-box with deterministic DB intelligence, or with live OpenAI when `OPENAI_API_KEY` is set in `.env`).

## Tech Stack

- **Framework**: Next.js 16 (App Router, TypeScript)
- **Styling**: Tailwind CSS + Lucide Icons
- **Database**: Prisma ORM + SQLite (switchable to PostgreSQL via `DATABASE_URL`)
- **Validation**: Zod

## Quick Start

```bash
npm install
npx prisma db push
npx tsx prisma/seed.ts
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the landing page, or go directly to [http://localhost:3000/dashboard](http://localhost:3000/dashboard) for the live Operations Hub.
