import os
import django
from django.conf import settings

# Setup Django environment
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'legal_doc_generator.settings')
django.setup()

from rest_framework.test import APIClient
from django.urls import reverse

print("--- START VERIFICATION ---")
try:
    client = APIClient()
    # We need to manually set the server name if it's not default, but APIClient usually handles it.
    
    try:
        url = reverse('generate-share-link')
        print(f"URL resolved to: {url}")
    except Exception as e:
        print(f"URL Resolution Failed: {e}")
        raise

    print("Skipping actual request to avoid DB issues.")
    
except Exception as e:
    print(f"ERROR: {e}")
    import traceback
    traceback.print_exc()
print("--- END VERIFICATION ---")
