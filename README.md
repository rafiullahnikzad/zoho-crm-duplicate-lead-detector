# 🔍 zoho-crm-duplicate-lead-detector

> **Zoho CRM Deluge Script** — Automatically detect duplicate leads on creation, tag them, add a warning note, and alert the admin.

![Zoho CRM](https://img.shields.io/badge/Zoho%20CRM-Custom%20Function-4f46e5?style=flat-square)
![Data Quality](https://img.shields.io/badge/Category-Data%20Quality-dc2626?style=flat-square)
![Trigger](https://img.shields.io/badge/Trigger-On%20Create%20(Lead)-f59e0b?style=flat-square)

---

## ❓ Problem This Solves

> *"Our CRM is full of duplicate leads. How do I automatically detect and flag them?"*

Duplicate leads are one of the **top data quality issues** reported by Zoho CRM users. They cause:
- Reps calling the same person twice (embarrassing)
- Inflated pipeline numbers
- Wrong reporting and forecasting
- Wasted marketing spend

---

## ✅ What This Script Does

On every new Lead creation, this script:
1. Searches for **existing Leads with the same email**
2. Also checks the **Contacts module** for the same email
3. If a duplicate is found:
   - Adds a **"Possible Duplicate" tag** to the new lead
   - Creates a **warning Note** with the duplicate record IDs
   - Sends an **email alert** to the CRM admin

---

## ⚙️ Setup

### Arguments
| Argument | Type | CRM Field |
|---|---|---|
| `lead_id` | String | `Leads.ID` |
| `admin_email` | String | Your admin email (hardcode or map) |

### Workflow Rule
- Module: **Leads** | Trigger: **On Create**
- No condition needed (runs on all new leads)
- Action: Custom Function

---

## 🔍 What It Checks

- Duplicate **Email** in Leads module
- Duplicate **Email** in Contacts module (existing customers re-entering as leads)

You can extend this to also check by **Phone Number** or **Company Name**.

---

## 👨‍💻 Author
**Rafiullah Nikzad** | Senior Zoho Developer @ CloudZ Technologies
🌐 [rafiullahnikzad.netlify.app](https://rafiullahnikzad.netlify.app)
