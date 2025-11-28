# Activity Diagrams

This document contains PlantUML code for the key workflows in the AdvocAI system. You can render these diagrams using any PlantUML viewer or editor.

## 1. Lawyer Connection & Chat Initiation

This diagram models the flow from a client sending a connection request to a lawyer accepting it, which triggers the creation of a chat conversation.

```plantuml
@startuml
title Lawyer Connection & Chat Initiation

|Client|
start
:Select Lawyer Profile;
:Click "Connect";
:Fill Connection Request Form
(Message, Preferred Time, etc.);
:Submit Request;

|Backend API|
:Receive POST /api/lawyers/{id}/connect/;
if (User is Lawyer?) then (yes)
    :Return Error ("Cannot connect with yourself");
    stop
else (no)
    :Check if Lawyer exists;
    if (Lawyer found?) then (no)
        :Return 404 Not Found;
        stop
    else (yes)
        :Check for existing pending request;
        if (Request exists?) then (yes)
            :Return Existing Request;
            stop
        else (no)
            :Create LawyerConnectionRequest
            (Status: Pending);
            :Generate Google Meet Link;
            :Save Request to DB;
            :Return 201 Created;
        endif
    endif
endif

|Lawyer|
:View Dashboard;
:See Pending Request;
:Review Request Details;
:Click "Accept";

|Backend API|
:Receive PATCH /api/lawyers/connections/{id}/;
:Validate Lawyer Permissions;
:Update Request Status to 'Accepted';
:Save Request;

:Check for existing ChatConversation;
if (Conversation exists?) then (yes)
    :Use existing conversation;
else (no)
    :Create new ChatConversation
    (Client, Lawyer, Active);
    :Create System Welcome Message;
endif

:Return 200 OK (Updated Request);

|Client|
:Receive Notification/Update;
:Access Chat Interface;

stop
@enduml
```

## 2. Document Generation (AI)

This diagram illustrates the process of generating legal documents using the AI Chat interface, including the handling of signatures and JSON parsing.

```plantuml
@startuml
title Document Generation Workflow

|User|
start
:Enter Document Details/Request;
if (Upload Signature?) then (yes)
    :Upload Signature Image;
    |Backend API|
    :Upload to Cloudinary;
    :Get Signature URL;
    :Append System Message with URL;
else (no)
endif

|Backend API|
:Receive POST /api/ai-generator/chat/;
:Extract Messages & Context;
:Call get_gemini_response();

|AI Service (Gemini)|
:Process Prompt & History;
:Generate Response;

|Backend API|
:Receive AI Response Text;
if (Response contains ```json?) then (yes)
    :Parse JSON content;
    :Return Document Data (JSON);
    |User|
    :View Generated Document;
    stop
else (no)
    :Return Question/Text;
    |User|
    :View Follow-up Question;
    :Provide Answer;
    detach
endif
@enduml
```

## 3. User Authentication (Signup & Login)

This diagram details the user signup and login processes, including OTP verification.

```plantuml
@startuml
title User Authentication Workflow

|User|
start
if (New User?) then (yes)
    :Fill Signup Form
    (Email, Password, Role);
    :Submit Signup;

    |Backend API|
    :Receive POST /api/auth/signup/;
    :Validate Data;
    :Create User (is_verified=False);
    :Generate OTP;
    :Send OTP via Email;
    :Return 201 Created;

    |User|
    :Receive OTP Email;
    :Enter OTP;
    :Submit Verification;

    |Backend API|
    :Receive POST /api/auth/verify-otp/;
    :Validate OTP;
    if (OTP Valid?) then (yes)
        :Set user.is_verified = True;
        :Generate JWT Tokens;
        :Return Tokens & User Data;
    else (no)
        :Return Error (Invalid OTP);
        stop
    endif

else (no)
    :Enter Email & Password;
    :Submit Login;

    |Backend API|
    :Receive POST /api/auth/login/;
    :Authenticate User;
    if (Valid Credentials?) then (yes)
        if (User Verified?) then (yes)
            :Generate JWT Tokens;
            :Return Tokens & User Data;
        else (no)
            :Generate OTP;
            :Send OTP via Email;
            :Return "Verification Required";
            detach
        endif
    else (no)
        :Return 401 Unauthorized;
        stop
    endif
endif

|User|
:Access Protected Routes;
stop
@enduml
```

## 4. Document Summarization & Chat

This diagram shows the workflow for uploading a document, getting an AI summary, and chatting with the document context.

```plantuml
@startuml
title Document Summarization & Chat

|User|
start
:Upload Document (PDF, DOCX, TXT);

|Backend API|
:Receive POST /api/summarizer/summarize/;
:Validate File Type & Size;
if (Valid?) then (no)
    :Return Error;
    stop
else (yes)
    :Extract Text from File;
    :Call Gemini API (Summarize);
    
    |AI Service|
    :Generate Summary;
    
    |Backend API|
    :Create DocumentSession
    (User, Text, Summary);
    :Save Session;
    :Return Summary & Session ID;
endif

|User|
:View Summary;
:Ask Question about Document;

|Backend API|
:Receive POST /api/summarizer/chat/;
:Retrieve DocumentSession;
:Retrieve Chat History;
:Construct Prompt
(Document Text + Summary + History + Question);
:Call Gemini API (Chat);

|AI Service|
:Generate Answer;

|Backend API|
:Save User Message & AI Response;
:Return Answer;

|User|
:View Answer;
stop
@enduml
```

## 5. Support Ticket Lifecycle

This diagram illustrates the lifecycle of a support ticket from creation to resolution.

```plantuml
@startuml
title Support Ticket Lifecycle

|User|
start
:Create Support Ticket;
:Submit (Subject, Description, Priority);

|Backend API|
:Receive POST /api/support/;
:Validate Data;
:Assign Current User;
:Create Ticket (Status: Active);
:Return Created Ticket;

|Admin/Support|
:View Ticket List;
:Select Ticket;
:Update Status (e.g., Solved);

|Backend API|
:Receive PATCH /api/support/{id}/update_status/;
:Validate Status;
:Update Ticket Status;
:Return Updated Ticket;

|User|
:View Ticket Status;
if (Status == Solved?) then (yes)
    :Ticket Closed;
    stop
else (no)
    :Wait for Resolution;
    detach
endif
@enduml
```

## 6. Document Management & Collaboration

This diagram covers creating documents via chat, updating them, and sharing with other users.

```plantuml
@startuml
title Document Management & Collaboration

|User (Owner)|
start
:Send Chat Message
("Draft a rental agreement");

|Backend API|
:Receive POST /api/documents/create_with_chat/;
:Call Gemini API;
:Generate Document Content;
:Create Conversation
(Title, Messages, Document Content);
:Return Conversation ID;

|User (Owner)|
:View Document;
:Click "Share";
:Enter Username & Permission (View/Edit);

|Backend API|
:Receive POST /api/documents/{id}/share_user/;
:Validate Owner Permissions;
:Update Shared Users List;
:Return Success;

|User (Collaborator)|
:View Shared Documents List;
:Select Document;
if (Permission == Edit?) then (yes)
    :Edit Document / Send Chat;
    |Backend API|
    :Receive Update;
    :Validate Edit Permission;
    :Update Conversation/Document;
    :Return Updated Content;
else (no)
    :View Only;
endif

|User (Collaborator)|
:Add Comment;
|Backend API|
:Receive POST /api/documents/{id}/comments/;
:Save Comment;
:Broadcast via WebSocket;
stop
@enduml
```

## 7. Lawyer Verification Process

This diagram details the administrative process of verifying a lawyer's profile.

```plantuml
@startuml
title Lawyer Verification Process

|Lawyer User|
start
:Register as Lawyer;
:Complete Profile
(License, Specialization, etc.);
:Submit for Verification;

|Backend API|
:Save Profile;
:Set Status = 'Pending';

|Admin User|
:Login as Admin;
:View Pending Lawyers List;
:Receive GET /api/lawyers/pending/;
:Review Lawyer Details;

if (Approve?) then (yes)
    :Click "Approve";
    :Add Optional Notes;
    
    |Backend API|
    :Receive PATCH /api/lawyers/verify/{id}/;
    :Set Profile Status = 'Approved';
    :Set User.is_lawyer_verified = True;
    :Set User.lawyer_verified_at = Now;
    :Save Changes;
    :Return Success;
    
    |Lawyer User|
    :Receive Approval Notification;
    :Access Lawyer Dashboard;
else (no)
    :Click "Reject";
    :Add Rejection Reason;
    
    |Backend API|
    :Receive PATCH /api/lawyers/verify/{id}/;
    :Set Profile Status = 'Rejected';
    :Save Changes;
    :Return Success;
    
    |Lawyer User|
    :Receive Rejection Notification;
    :Update Profile / Appeal;
endif
stop
@enduml
```

## 8. Document Export (PDF)

This diagram shows the process of converting a markdown document to a PDF file for download.

```plantuml
@startuml
title Document Export (PDF)

|User|
start
:View Document;
:Click "Download PDF";

|Backend API|
:Receive POST /api/utils/download-pdf/
(or GET /api/utils/download-latest-pdf/{id});
:Retrieve Document Content (Markdown);
:Convert Markdown to HTML;
:Apply CSS Styles;
:Convert HTML to PDF (xhtml2pdf);

if (Conversion Successful?) then (yes)
    :Return PDF File Response
    (Content-Type: application/pdf);
else (no)
    :Return Error 500;
    stop
endif

|User|
:Browser Downloads File;
stop
@enduml
```

## 9. Chat Interaction (Messaging & Document Sharing)

This diagram details the real-time chat interaction between a client and a lawyer, including document sharing.

```plantuml
@startuml
title Chat Interaction (Messaging & Document Sharing)

|Sender (Client/Lawyer)|
start
:Open Chat Interface;
if (Send Text Message?) then (yes)
    :Type Message;
    :Click Send;
else (Share Document?)
    :Select Document;
    :Click Share;
endif

|Backend API|
:Receive POST /api/chat/conversations/{id}/messages/;
:Validate User Participation;

if (Message Type == Document?) then (yes)
    :Validate Document ID;
    :Create Message (Type: Document);
else (no)
    :Create Message (Type: Text);
endif

:Save Message to DB;
:Update Conversation Timestamp;
:Return Created Message;

|Sender|
:Update Chat UI;

|Receiver (Lawyer/Client)|
:Poll/Receive Update;
:View New Message;

|Backend API|
:Receive GET /api/chat/conversations/{id}/messages/;
:Retrieve Messages;
:Mark Unread Messages as Read
(where sender != current_user);
:Return Messages List;

stop
@enduml
```

## 10. Forgot Password Workflow

This diagram illustrates the process for a user to reset their password using OTP verification.

```plantuml
@startuml
title Forgot Password Workflow

|User|
start
:Click "Forgot Password";
:Enter Email Address;
:Submit;

|Backend API|
:Receive POST /api/auth/forgot-password/;
:Check if User exists;
if (User exists?) then (no)
    :Return 404 Not Found;
    stop
else (yes)
    :Check Auth Provider;
    if (Google Auth?) then (yes)
        :Return Error
        ("Use Google Sign In");
        stop
    else (no)
        :Generate OTP;
        :Send OTP via Email;
        :Return 200 OK;
    endif
endif

|User|
:Receive OTP Email;
:Enter OTP;
:Enter New Password;
:Submit Reset Request;

|Backend API|
:Receive POST /api/auth/reset-password/;
:Validate OTP;
if (OTP Valid?) then (yes)
    :Update User Password;
    :Clear OTP;
    :Return 200 OK;
    
    |User|
    :Login with New Password;
else (no)
    :Return Error
    ("Invalid or Expired OTP");
    stop
endif

stop
@enduml
```
