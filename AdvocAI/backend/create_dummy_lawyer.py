import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'legal_doc_generator.settings')
django.setup()

from authentication.models import User, LawyerProfile
from datetime import datetime

def create_dummy_lawyer():
    """Create a dummy lawyer for testing the lawyer connect feature"""
    
    # Check if lawyer already exists
    existing_user = User.objects(email='lawyer.demo@advocai.com').first()
    if existing_user:
        print(f"Lawyer user already exists: {existing_user.email}")
        # Check if profile exists
        existing_profile = LawyerProfile.objects(user=existing_user).first()
        if existing_profile:
            print(f"Lawyer profile already exists for: {existing_user.name}")
            return existing_user, existing_profile
        else:
            print("Creating lawyer profile for existing user...")
            user = existing_user
    else:
        # Create lawyer user
        print("Creating new lawyer user...")
        user = User.create_user(
            email='lawyer.demo@advocai.com',
            username='lawyer_demo',
            password='lawyer123',
            name='Sarah Johnson',
            role='lawyer',
            is_verified=True,
            is_lawyer_verified=True,
            lawyer_verification_status='approved',
            lawyer_verified_at=datetime.utcnow()
        )
        print(f"✅ Created lawyer user: {user.email}")
    
    # Create lawyer profile
    try:
        profile = LawyerProfile(
            user=user,
            phone='+1-555-0123',
            education='Harvard Law School, J.D. (2015)',
            experience_years=8,
            law_firm='Johnson & Associates',
            specializations=[
                'Corporate Law',
                'Contract Law',
                'Intellectual Property',
                'Business Litigation'
            ],
            license_number='LAW-2015-12345',
            bar_council_id='BAR-NY-54321',
            consultation_fee='$250/hour',
            bio='''Experienced corporate attorney with over 8 years of practice in business law, contracts, and intellectual property. 

I specialize in helping startups and small businesses navigate legal complexities, draft contracts, and protect their intellectual property. My approach is client-focused, ensuring that legal solutions align with business goals.

Notable achievements:
• Successfully represented 50+ startups in funding rounds
• Drafted and negotiated contracts worth over $100M
• Expert in trademark and patent law
• Regular speaker at legal tech conferences

I'm passionate about making legal services accessible and understandable for entrepreneurs and business owners.''',
            verification_status='approved',
            verification_notes='All documents verified. License and bar council ID confirmed.',
            verified_at=datetime.utcnow(),
            created_at=datetime.utcnow(),
            updated_at=datetime.utcnow()
        )
        profile.save()
        print(f"✅ Created lawyer profile for: {user.name}")
        print(f"\n📋 Lawyer Details:")
        print(f"   Name: {user.name}")
        print(f"   Email: {user.email}")
        print(f"   Username: {user.username}")
        print(f"   Password: lawyer123")
        print(f"   Specializations: {', '.join(profile.specializations)}")
        print(f"   Experience: {profile.experience_years} years")
        print(f"   Law Firm: {profile.law_firm}")
        print(f"   Consultation Fee: {profile.consultation_fee}")
        print(f"   Verification Status: {profile.verification_status}")
        
        return user, profile
        
    except Exception as e:
        print(f"❌ Error creating lawyer profile: {e}")
        return user, None

if __name__ == '__main__':
    print("=" * 60)
    print("Creating Dummy Lawyer for Testing")
    print("=" * 60)
    
    try:
        user, profile = create_dummy_lawyer()
        
        if user and profile:
            print("\n" + "=" * 60)
            print("✅ SUCCESS! Dummy lawyer created successfully!")
            print("=" * 60)
            print("\n🔍 You can now test the lawyer connect feature:")
            print("   1. Go to the 'Connect' page in the frontend")
            print("   2. You should see 'Sarah Johnson' in the lawyers list")
            print("   3. Click on her profile to view details")
            print("   4. Send a connection request to test the feature")
            print("\n💡 You can also login as the lawyer:")
            print(f"   Email: {user.email}")
            print("   Password: lawyer123")
            print("=" * 60)
        else:
            print("\n❌ Failed to create complete lawyer profile")
            
    except Exception as e:
        print(f"\n❌ Error: {e}")
        import traceback
        traceback.print_exc()
