"""
Test script to verify Chat and Lawyer API endpoints are working correctly.
Run this after starting the Django server.

Usage:
    python test_integration.py

Requirements:
    - Django server running on http://16.171.66.4:8000
    - Valid JWT token (get from login)
"""

import requests
import json
from datetime import datetime

# Configuration
BASE_URL = "http://16.171.66.4:8000/api"
TOKEN = ""  # Replace with your JWT token after logging in

# Headers
headers = {
    "Authorization": f"Bearer {TOKEN}",
    "Content-Type": "application/json"
}


def print_response(response, endpoint_name):
    """Pretty print API response"""
    print(f"\n{'='*60}")
    print(f"Testing: {endpoint_name}")
    print(f"{'='*60}")
    print(f"Status Code: {response.status_code}")
    print(f"Response:")
    try:
        print(json.dumps(response.json(), indent=2))
    except:
        print(response.text)
    print(f"{'='*60}\n")


def test_lawyer_endpoints():
    """Test Lawyer App endpoints"""
    print("\n🧑‍⚖️  TESTING LAWYER ENDPOINTS")
    print("="*60)
    
    # Test 1: List all lawyers
    response = requests.get(f"{BASE_URL}/lawyers/", headers=headers)
    print_response(response, "GET /api/lawyers/ - List all lawyers")
    
    # Test 2: Get lawyer dashboard (only works if user is a lawyer)
    response = requests.get(f"{BASE_URL}/lawyers/dashboard/", headers=headers)
    print_response(response, "GET /api/lawyers/dashboard/ - Lawyer dashboard")
    
    # Test 3: Get connection requests
    response = requests.get(f"{BASE_URL}/lawyers/connections/", headers=headers)
    print_response(response, "GET /api/lawyers/connections/ - Connection requests")
    
    # Test 4: Get pending lawyers (admin only)
    response = requests.get(f"{BASE_URL}/lawyers/admin/pending/", headers=headers)
    print_response(response, "GET /api/lawyers/admin/pending/ - Pending lawyers (admin)")


def test_chat_endpoints():
    """Test Chat App endpoints"""
    print("\n💬 TESTING CHAT ENDPOINTS")
    print("="*60)
    
    # Test 1: List all conversations
    response = requests.get(f"{BASE_URL}/chat/conversations/", headers=headers)
    print_response(response, "GET /api/chat/conversations/ - List conversations")


def test_authentication():
    """Test if authentication is working"""
    print("\n🔐 TESTING AUTHENTICATION")
    print("="*60)
    
    # Test without token
    response = requests.get(f"{BASE_URL}/lawyers/")
    print_response(response, "GET /api/lawyers/ - Without authentication (should fail)")
    
    # Test with token
    if TOKEN:
        response = requests.get(f"{BASE_URL}/lawyers/", headers=headers)
        print_response(response, "GET /api/lawyers/ - With authentication")
    else:
        print("⚠️  No token provided. Set TOKEN variable to test authenticated requests.")


def test_health_check():
    """Test if server is running"""
    print("\n🏥 TESTING SERVER HEALTH")
    print("="*60)
    
    try:
        response = requests.get(f"{BASE_URL}/utils/health/", timeout=5)
        print_response(response, "GET /api/utils/health/ - Health check")
        return True
    except requests.exceptions.RequestException as e:
        print(f"❌ Server is not responding: {e}")
        print("Make sure Django server is running on http://16.171.66.4:8000")
        return False


def main():
    """Run all tests"""
    print("\n" + "="*60)
    print("🚀 ADVOCAI API INTEGRATION TEST")
    print("="*60)
    print(f"Base URL: {BASE_URL}")
    print(f"Token: {'✅ Set' if TOKEN else '❌ Not set (some tests will fail)'}")
    print(f"Time: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}")
    
    # Check if server is running
    if not test_health_check():
        return
    
    # Test authentication
    test_authentication()
    
    # Only run authenticated tests if token is provided
    if TOKEN:
        test_lawyer_endpoints()
        test_chat_endpoints()
    else:
        print("\n⚠️  Skipping authenticated endpoint tests.")
        print("To test authenticated endpoints:")
        print("1. Login to get a JWT token")
        print("2. Set the TOKEN variable in this script")
        print("3. Run the script again")
    
    print("\n" + "="*60)
    print("✅ TEST COMPLETE")
    print("="*60)


if __name__ == "__main__":
    main()
