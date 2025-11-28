"""
Centralized Gemini API client configuration.
This module provides a singleton-like interface to the Google Generative AI client.
"""
from django.conf import settings
import google.generativeai as genai


def get_gemini_client():
    """
    Returns the configured Gemini API client.
    If GEMINI_API_KEY is not set, returns a mock client for testing.
    """
    if not settings.GEMINI_API_KEY:
        # Return mock client for testing/development without API key
        class MockPart:
            def __init__(self, text):
                self.text = text
        
        class MockContent:
            def __init__(self, text):
                self.parts = [MockPart(text)]
        
        class MockCandidate:
            def __init__(self, text):
                self.content = MockContent(text)
        
        class MockGenerateContentResponse:
            def __init__(self, text="This is a mock response from the AI."):
                self.candidates = [MockCandidate(text)]
        
        class MockGenerativeModel:
            def generate_content(self, contents, **kwargs):
                return MockGenerateContentResponse()
        
        class MockGenai:
            def __init__(self):
                self.GenerativeModel = MockGenerativeModel
                self.types = self._create_types()
            
            def _create_types(self):
                """Create mock types module"""
                class MockTypes:
                    class GenerationConfig:
                        def __init__(self, **kwargs):
                            self.temperature = kwargs.get('temperature', 0.7)
                            self.max_output_tokens = kwargs.get('max_output_tokens', 2000)
                return MockTypes()
        
        return MockGenai()
    
    # Configure and return real Gemini client
    genai.configure(api_key=settings.GEMINI_API_KEY)
    return genai


def _get_llm_model_name():
    """
    Returns the model name to use for Gemini API calls.
    This allows for easy switching between different Gemini models.
    """
    return 'gemini-flash-lite-latest'
