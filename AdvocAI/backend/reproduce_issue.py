import re
import json

def extract_json_from_response(response_text):
    """
    Extracts JSON content from AI response text.
    Looks for JSON wrapped in code blocks (```json...```) or raw JSON.
    Returns the parsed JSON object if found, otherwise None.
    """
    if not response_text:
        return None
    
    try:
        # Try to find JSON in code blocks first
        # The original regex from utils.py
        json_match = re.search(r'```json\s*(\{.*?\})\s*```', response_text, re.DOTALL)
        if json_match:
            print("Regex matched!")
            json_str = json_match.group(1)
            # Fix invalid escapes: \ followed by something that isn't a valid escape char
            # Valid escapes: " \ / b f n r t u
            # We want to replace \ with \\ if it's NOT followed by one of these.
            # Regex: \\(?![\\"/bfnrtu])
            # Note: / is optional to escape in JSON but valid.
            fixed_json_str = re.sub(r'\\(?![\\"/bfnrtu])', r'\\\\', json_str)
            return json.loads(fixed_json_str)
        else:
            print("Regex did NOT match.")
        
        # Try to parse the entire response as JSON
        # Apply same fix
        fixed_response_text = re.sub(r'\\(?![\\"/bfnrtu])', r'\\\\', response_text)
        return json.loads(fixed_response_text)
    except (json.JSONDecodeError, AttributeError) as e:
        print(f"JSON Decode Error: {e}")
        if isinstance(e, json.JSONDecodeError):
            print(f"Error at position: {e.pos}")
            if e.pos < len(e.doc):
                print(f"Character at error: {repr(e.doc[e.pos])}")
                start = max(0, e.pos - 20)
                end = min(len(e.doc), e.pos + 20)
                print(f"Context: {repr(e.doc[start:end])}")
        return None

# The text provided by the user (simulated)
user_provided_text = """Since you confirmed you do not want to make any changes to the draft, I will now generate the final document in the requested JSON format.

```json
{
  "type": "document",
  "text": "# RESIDENTIAL LEASE AGREEMENT\\n\\nThis Residential Lease Agreement (the \\"Agreement\\") is made and entered into this [DAY_OF_MONTH] day of [MONTH], [YEAR], by and between the Landlord and the Tenant(s) identified below.\\n\\n***\\n\\n## 1. PARTIES\\n\\n**1.1 Landlord:**\\n\\n*   **Name:** [LANDLORD_FULL_LEGAL_NAME]\\n*   **Address:** [LANDLORD_STREET_ADDRESS], [LANDLORD_CITY], [LANDLORD_STATE] [LANDLORD_ZIP_CODE]\\n\\n**1.2 Tenant(s):**\\n\\n*   **Primary Tenant Name:** [TENANT_1_FULL_LEGAL_NAME]\\n*   **Secondary Tenant Name(s):** [TENANT_2_FULL_LEGAL_NAME (IF APPLICABLE)]\\n*   **Address:** [TENANT_CURRENT_MAILING_ADDRESS]\\n\\n## 2. PREMISES\\n\\nThe Landlord hereby leases to the Tenant, and the Tenant hereby leases from the Landlord, the property located at:\\n\\n**Address (The Premises):** [PREMISES_STREET_ADDRESS], Unit/Apt [UNIT_NUMBER], [CITY], [STATE] [ZIP_CODE]\\n\\n## 3. LEASE TERM\\n\\nThis tenancy shall be for a fixed term commencing on **[START_DATE]** and terminating on **[END_DATE]** (the \\"Term\\").\\n\\n*   *Possession:* Tenant shall take possession of the Premises on the Commencement Date.\\n*   *Holdover:* If the Tenant remains in possession after the expiration of the Term without the express written consent of the Landlord, the tenancy shall automatically convert to a month-to-month tenancy under the same terms, subject to termination by either party with [NOTICE_PERIOD_DAYS] days' written notice.\\n\\n## 4. RENT\\n\\n**4.1 Monthly Rent:** The Tenant shall pay to the Landlord the sum of **$[MONTHLY_RENT_AMOUNT]** (\[AMOUNT_IN_WORDS] Dollars) per month.\\n\\n**4.2 Due Date:** Rent is due and payable in advance on the **[DAY_RENT_IS_DUE, e.g., 1st]** day of each calendar month.\\n\\n**4.3 Late Fees:** If rent is not received within [GRACE_PERIOD_DAYS] days after the due date, a late fee of **$[LATE_FEE_AMOUNT]** shall be assessed.\\n\\n## 5. SECURITY DEPOSIT\\n\\nThe Tenant shall pay to the Landlord a Security Deposit of **$[SECURITY_DEPOSIT_AMOUNT]** (\[DEPOSIT_AMOUNT_IN_WORDS] Dollars) upon the execution of this Agreement. This deposit shall be held in accordance with [STATE] law.\\n\\n## 6. USE OF PREMISES AND RULES\\n\\n**6.1 Occupancy:** The Premises shall be used and occupied solely by the Tenant(s) listed in Section 1.2 and the following minor children: [LIST_OF_CHILDREN_NAMES, IF ANY].\\n\\n**6.2 Pets:** The keeping of pets on the Premises is **[ALLOWED/NOT_ALLOWED]**. If allowed, the Tenant must pay a non-refundable pet fee of $[PET_FEE] and a monthly pet rent of $[PET_RENT].\\n\\n**6.3 Smoking:** Smoking of any substance is strictly prohibited inside the dwelling unit and within [DISTANCE] feet of any entrance.\\n\\n**6.4 Alterations:** Tenant shall make no alterations, additions, or improvements to the Premises without the prior written consent of the Landlord.\\n\\n## 7. UTILITIES\\n\\nThe responsibility for payment of utilities and services for the Premises shall be as follows:\\n\\n*   **Landlord Responsible For:** [LIST_LANDLORD_UTILITIES, e.g., Water, Trash]\\n*   **Tenant Responsible For:** [LIST_TENANT_UTILITIES, e.g., Electricity, Gas, Internet]\\n\\n## 8. GOVERNING LAW\\n\\nThis Agreement shall be governed by, construed, and enforced in accordance with the laws of the State of **[STATE_GOVERNING_LAW]**.\\n\\n***\\n\\n## SIGNATURES\\n\\nIN WITNESS WHEREOF, the Parties have executed this Agreement as of the date first written above.\\n\\n**LANDLORD:**\\n\\n______________________________\\n[LANDLORD_FULL_LEGAL_NAME]\\n\\n**TENANT(S):**\\n\\n______________________________\\n[TENANT_1_FULL_LEGAL_NAME]\\n\\n______________________________\\n[TENANT_2_FULL_LEGAL_NAME (IF APPLICABLE)]\\n\\n"
}
```
"""

result = extract_json_from_response(user_provided_text)
if result:
    print("Extraction SUCCESS!")
    print(f"Type: {result.get('type')}")
else:
    print("Extraction FAILED!")
