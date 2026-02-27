// ============================================================
// ZOHO CRM — DELUGE SCRIPT
// Title   : Duplicate Lead Detector & Auto-Merge Alert
// Trigger : Workflow Rule → On Create (Leads module)
// Author  : Rafiullah Nikzad | CloudZ Technologies
// ============================================================
//
// PROBLEM THIS SOLVES:
// Duplicate leads are one of the biggest data quality problems
// in Zoho CRM. When the same lead comes in twice (via web form,
// import, manual entry), reps waste time on duplicates and
// pipeline data becomes inaccurate.
//
// SOLUTION:
// On every new lead creation, this script checks if a lead with
// the same email already exists. If found, it:
//  1. Flags the new lead with a "Possible Duplicate" tag
//  2. Adds a note with the duplicate lead's ID
//  3. Sends an email alert to the CRM admin
// ============================================================

void detectDuplicateLead(string lead_id, string admin_email)
{
    // ── Step 1: Fetch the newly created lead ──────────────
    newLead   = zoho.crm.getRecordById("Leads", lead_id.toLong());
    leadEmail = newLead.get("Email");
    leadName  = newLead.get("Last_Name");
    leadFirst = newLead.get("First_Name");

    if (leadEmail == null || leadEmail == "")
    {
        info "No email on this lead. Cannot check for duplicates.";
        return;
    }

    // ── Step 2: Search for existing leads with same email ─
    searchCriteria = "(Email:equals:" + leadEmail + ")";
    existingLeads  = zoho.crm.searchRecords("Leads", searchCriteria, 1, 5);

    duplicatesFound = list();
    for each existingLead in existingLeads
    {
        existingId = existingLead.get("id").toString();
        if (existingId != lead_id)
        {
            duplicatesFound.add(existingId);
        }
    }

    if (duplicatesFound.size() == 0)
    {
        // Also check Contacts module
        contactSearch = zoho.crm.searchRecords("Contacts", "(Email:equals:" + leadEmail + ")", 1, 5);
        if (contactSearch.size() > 0)
        {
            existingContactId = contactSearch.get(0).get("id").toString();
            duplicatesFound.add("CONTACT:" + existingContactId);
        }
    }

    if (duplicatesFound.size() == 0)
    {
        info "No duplicates found for: " + leadEmail;
        return;
    }

    // ── Step 3: Tag the lead as possible duplicate ────────
    tagUpdate = map();
    tagUpdate.put("Tag", "Possible Duplicate");
    zoho.crm.updateRecord("Leads", lead_id.toLong(), tagUpdate);

    // ── Step 4: Add a note with duplicate info ────────────
    noteContent = "⚠️ POSSIBLE DUPLICATE DETECTED\n\n"
                + "This lead (Email: " + leadEmail + ") may already exist.\n"
                + "Existing record IDs: " + duplicatesFound.toString() + "\n\n"
                + "Please review and merge if necessary.\n"
                + "Detected on: " + zoho.currentdate.toString("yyyy-MM-dd HH:mm");

    noteData = map();
    noteData.put("Note_Title", "⚠️ Possible Duplicate Lead");
    noteData.put("Note_Content", noteContent);
    noteData.put("Parent_Id", lead_id);
    noteData.put("se_module", "Leads");
    zoho.crm.createRecord("Notes", noteData);

    // ── Step 5: Email alert to CRM Admin ─────────────────
    emailBody = "<h3>⚠️ Duplicate Lead Detected in Zoho CRM</h3>"
              + "<p><b>New Lead:</b> " + leadFirst + " " + leadName + " (" + leadEmail + ")</p>"
              + "<p><b>New Lead ID:</b> " + lead_id + "</p>"
              + "<p><b>Possible Duplicate IDs:</b> " + duplicatesFound.toString() + "</p>"
              + "<p>Please login to Zoho CRM and review/merge these records.</p>";

    sendmail
    [
        from: zoho.adminuserid
        to: admin_email
        subject: "⚠️ Duplicate Lead Detected: " + leadFirst + " " + leadName
        message: emailBody
        ishtml: true
    ];

    info "Duplicate detected! Lead flagged and admin notified.";
}
