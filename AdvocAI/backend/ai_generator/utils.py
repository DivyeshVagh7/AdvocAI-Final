from django.conf import settings
import json
import re
from utils.gemini_client import get_gemini_client, _get_llm_model_name # Centralized Gemini client
import google.api_core.exceptions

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
        json_match = re.search(r'```json\s*(\{.*?\})\s*```', response_text, re.DOTALL)
        if json_match:
            json_str = json_match.group(1)
            # Fix invalid escapes: \ followed by something that isn't a valid escape char
            # Valid escapes: " \ / b f n r t u
            # We want to replace \ with \\ if it's NOT followed by one of these.
            # Regex: \\(?![\\"/bfnrtu])
            fixed_json_str = re.sub(r'\\(?![\\"/bfnrtu])', r'\\\\', json_str)
            return json.loads(fixed_json_str)
        
        # Try to parse the entire response as JSON
        # Apply same fix
        fixed_response_text = re.sub(r'\\(?![\\"/bfnrtu])', r'\\\\', response_text)
        return json.loads(fixed_response_text)
    except (json.JSONDecodeError, AttributeError):
        return None

def get_gemini_response(user_message, document_context="", conversation_history=None):
    """
    Generates an AI response using the Gemini API based on the user message and document context.
    Returns the raw text response from the AI.
    """
    gemini_client_instance = get_gemini_client()

    system_instruction_text = """You are a helpful legal assistant. Your goal is to help the user create a legal document.
- First, ask follow-up questions to gather all the necessary details.
- When you have enough information, generate the full legal document.
- The document **must** be in well-structured **Markdown format**. This includes:
    - **Document Title:** The main title of the document (`# Document Title`) should be at the very top, centered implicitly by markdown rendering, and clearly state the document's purpose.
    - **Headings:** Use clear and hierarchical headings (`#`, `##`, `###`) for sections and sub-sections.
    - **Lists:** Use unordered (`*` or `-`) and ordered (`1.`) lists where appropriate.
    - **Emphasis:** Use bold (`**text**`) for important terms and italics (`*text*`) for emphasis.
    - **Section Separation:** Use two newlines between sections to ensure clear visual separation.
    - **Placeholders:** For any information not provided by the user, use clear, descriptive placeholders in `[CAPITALIZED_SNAKE_CASE]` format (e.g., `[PARTY 1 NAME]`, `[EFFECTIVE DATE]`, `[AMOUNT IN WORDS]`).
- When you are ready to generate the document, provide it in a JSON format like this: ```json{"type": "document", "text": "...your Markdown document here..."}```.
- If the user asks to update some information, you must look for the previous document you generated in the conversation history. You will use that document as the basis for your new version.
- You must then regenerate the **entire** document, incorporating the user's requested changes, and provide it again in the same JSON format. Do not just provide the updated line or a confirmation message.
- **Signature Handling:** If the user uploads a signature, you will see a system message like `(System: The user has uploaded a signature...)` with a URL. When you generate the document, you **must** include this signature at the appropriate signature lines using the provided URL in the correct markdown format: `![Signature]({signature_url})`. **Do NOT acknowledge the system message about the signature upload in your conversational response.**
"""
    
    # Construct the conversation history for Gemini
    gemini_conversation_history = []
    
    # Add system instruction as the first user message
    gemini_conversation_history.append({
        "role": "user", 
        "parts": [{"text": system_instruction_text}]
    })
    
    # Add a dummy model response to acknowledge the system instruction
    gemini_conversation_history.append({
        "role": "model",
        "parts": [{"text": "Understood. I'll help you create a legal document. What type of document would you like to create?"}]
    })
    
    # Add previous conversation history if available
    if conversation_history:
        for msg in conversation_history:
            role = "user" if msg.get('sender') == 'user' else "model"
            text = msg.get('text', '')
            if text:  # Only add non-empty messages
                gemini_conversation_history.append({
                    "role": role,
                    "parts": [{"text": text}]
                })
    
    # Add the current user message with document context if available
    full_user_message = user_message
    if document_context:
        full_user_message = f"Current document content:\n```markdown\n{document_context}\n```\n\nUser request: {user_message}"
    
    gemini_conversation_history.append({
        "role": "user",
        "parts": [{"text": full_user_message}]
    })

    # Call Gemini API
    try:
        chat_completion = gemini_client_instance.GenerativeModel(_get_llm_model_name()).generate_content(
            gemini_conversation_history,
            generation_config=gemini_client_instance.types.GenerationConfig(
                temperature=0.7,
                max_output_tokens=2000,
            ),
            safety_settings=[
                {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_NONE"},
                {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_NONE"},
                {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_NONE"},
                {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_NONE"},
            ]
        )
        response_text = chat_completion.candidates[0].content.parts[0].text
        return response_text
    except google.api_core.exceptions.ResourceExhausted as e:
        error_message = f"Quota exceeded for Gemini API. Please try again later. Details: {e}"
        print(f"ERROR: {error_message}") # Log to console for debugging
        # Return a structured error response that the frontend can parse
        return json.dumps({
            "type": "error",
            "text": "I'm sorry, I've hit my daily limit for generating content. Please try again after some time. If this persists, the project owner might need to upgrade the Gemini API plan."
        })
    except Exception as e:
        error_message = f"An unexpected error occurred with the Gemini API: {e}"
        print(f"ERROR: {error_message}") # Log to console for debugging
        return json.dumps({
            "type": "error",
            "text": "An unexpected error occurred while communicating with the AI. Please try again."
        })

def get_gemini_response_stream(user_message, document_context="", conversation_history=None):
    """
    Generates an AI response using the Gemini API based on the user message and document context.
    Yields chunks of text response from the AI.
    """
    gemini_client_instance = get_gemini_client()

    system_instruction_text = """You are a helpful legal assistant. Your goal is to help the user create a legal document.
- First, ask follow-up questions to gather all the necessary details.
- When you have enough information, generate the full legal document.
- The document **must** be in well-structured **Markdown format**. This includes:
    - **Document Title:** The main title of the document (`# Document Title`) should be at the very top, centered implicitly by markdown rendering, and clearly state the document's purpose.
    - **Headings:** Use clear and hierarchical headings (`#`, `##`, `###`) for sections and sub-sections.
    - **Lists:** Use unordered (`*` or `-`) and ordered (`1.`) lists where appropriate.
    - **Emphasis:** Use bold (`**text**`) for important terms and italics (`*text*`) for emphasis.
    - **Section Separation:** Use two newlines between sections to ensure clear visual separation.
    - **Placeholders:** For any information not provided by the user, use clear, descriptive placeholders in `[CAPITALIZED_SNAKE_CASE]` format (e.g., `[PARTY 1 NAME]`, `[EFFECTIVE DATE]`, `[AMOUNT IN WORDS]`).
- When you are ready to generate the document, provide it in a JSON format like this: ```json{"type": "document", "text": "...your Markdown document here..."}```.
- If the user asks to update some information, you must look for the previous document you generated in the conversation history. You will use that document as the basis for your new version.
- You must then regenerate the **entire** document, incorporating the user's requested changes, and provide it again in the same JSON format. Do not just provide the updated line or a confirmation message.
- **Signature Handling:** If the user uploads a signature, you will see a system message like `(System: The user has uploaded a signature...)` with a URL. When you generate the document, you **must** include this signature at the appropriate signature lines using the provided URL in the correct markdown format: `![Signature]({signature_url})`. **Do NOT acknowledge the system message about the signature upload in your conversational response.**
"""
    
    # Construct the conversation history for Gemini
    gemini_conversation_history = []
    
    # Add system instruction as the first user message
    gemini_conversation_history.append({
        "role": "user", 
        "parts": [{"text": system_instruction_text}]
    })
    
    # Add a dummy model response to acknowledge the system instruction
    gemini_conversation_history.append({
        "role": "model",
        "parts": [{"text": "Understood. I'll help you create a legal document. What type of document would you like to create?"}]
    })
    
    # Add previous conversation history if available
    if conversation_history:
        for msg in conversation_history:
            role = "user" if msg.get('sender') == 'user' else "model"
            text = msg.get('text', '')
            if text:  # Only add non-empty messages
                gemini_conversation_history.append({
                    "role": role,
                    "parts": [{"text": text}]
                })
    
    # Add the current user message with document context if available
    full_user_message = user_message
    if document_context:
        full_user_message = f"Current document content:\n```markdown\n{document_context}\n```\n\nUser request: {user_message}"
    
    gemini_conversation_history.append({
        "role": "user",
        "parts": [{"text": full_user_message}]
    })

    # Call Gemini API with streaming
    try:
        response = gemini_client_instance.GenerativeModel(_get_llm_model_name()).generate_content(
            gemini_conversation_history,
            generation_config=gemini_client_instance.types.GenerationConfig(
                temperature=0.7,
                max_output_tokens=2000,
            ),
            safety_settings=[
                {"category": "HARM_CATEGORY_HARASSMENT", "threshold": "BLOCK_NONE"},
                {"category": "HARM_CATEGORY_HATE_SPEECH", "threshold": "BLOCK_NONE"},
                {"category": "HARM_CATEGORY_SEXUALLY_EXPLICIT", "threshold": "BLOCK_NONE"},
                {"category": "HARM_CATEGORY_DANGEROUS_CONTENT", "threshold": "BLOCK_NONE"},
            ],
            stream=True
        )
        
        for chunk in response:
            if chunk.text:
                yield chunk.text

    except google.api_core.exceptions.ResourceExhausted as e:
        error_message = f"Quota exceeded for Gemini API. Please try again later. Details: {e}"
        print(f"ERROR: {error_message}")
        yield json.dumps({
            "type": "error",
            "text": "I'm sorry, I've hit my daily limit for generating content. Please try again after some time."
        })
    except Exception as e:
        error_message = f"An unexpected error occurred with the Gemini API: {e}"
        print(f"ERROR: {error_message}")
        yield json.dumps({
            "type": "error",
            "text": "An unexpected error occurred while communicating with the AI. Please try again."
        })