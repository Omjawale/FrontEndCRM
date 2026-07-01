# Data Dictionary: GrahakkCRM

This document provides a summary of key data fields used within the GrahakkCRM application. It is intended for use by product, finance, and other non-technical teams.

---

## Lead

Represents a potential customer or sales opportunity.

| Field | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Unique identifier for the lead. | `ld_a1b2c3d4` |
| `created_at` | `datetime` | The timestamp when the lead was created. | `2024-07-25T10:00:00Z` |
| `source` | `enum` | The channel through which the lead was acquired. | `web`, `form`, `referral` |
| `stage` | `enum` | The current stage of the lead in the sales pipeline. | `new`, `contacted`, `won` |
| `owner_id` | `string` | The ID of the employee assigned to this lead. | `emp_x_y_z` |
| `estimated_value` | `numeric` | The potential monetary value of the deal. | `50000` |

---

## Call

Represents a recorded call activity with a lead or customer.

| Field | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Unique identifier for the call record. | `call_1a2b3c` |
| `start_at` | `datetime` | The timestamp when the call started. | `2024-07-25T11:30:00Z` |
| `end_at` | `datetime` | The timestamp when the call ended. | `2024-07-25T11:35:00Z` |
| `duration` | `integer` | Total duration of the call in seconds. | `300` |
| `agent_id` | `string` | The ID of the employee who made the call. | `emp_x_y_z` |
| `outcome` | `string` | The result of the call. | `Connected`, `No Answer` |
| `recording_url` | `string` | A secure link to the call recording. | `https://recordings.storage/..`|

---

## Deal

Represents a specific sales deal associated with a lead, used for forecasting.

| Field | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `amount` | `numeric` | The actual or proposed value of the deal. | `75000` |
| `probability` | `numeric` | Likelihood of closing the deal (as a percentage). | `50` |
| `stage` | `enum` | The current stage of the deal. | `qualified`, `negotiation` |
| `expected_close_date` | `date` | The anticipated date the deal will close. | `2024-08-15` |

---

## Employee

Represents an internal user of the CRM system.

| Field | Type | Description | Example |
| :--- | :--- | :--- | :--- |
| `id` | `string` | Unique identifier for the employee. | `emp_x_y_z` |
| `role` | `string` | The assigned role determining permissions. | `Agent`, `Manager`, `Finance` |
| `team` | `string` | The team the employee belongs to. | `Sales Team A` |
| `branch` | `string` | The physical or logical branch of the employee. | `North Branch` |
| `attendance` | `object` | Records related to employee clock-in/out times. | `{...}` |
