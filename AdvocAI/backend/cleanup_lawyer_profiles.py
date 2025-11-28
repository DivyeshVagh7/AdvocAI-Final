import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'legal_doc_generator.settings')
django.setup()

from authentication.models import User, LawyerProfile
from mongoengine import DoesNotExist

def cleanup_orphaned_profiles():
    """Remove lawyer profiles that reference non-existent users"""
    
    print("=" * 60)
    print("Cleaning up orphaned lawyer profiles...")
    print("=" * 60)
    
    all_profiles = LawyerProfile.objects()
    orphaned_count = 0
    valid_count = 0
    
    for profile in all_profiles:
        try:
            # Try to access the user
            user = profile.user
            if user:
                print(f"✅ Valid profile for user: {user.email}")
                valid_count += 1
            else:
                print(f"❌ Orphaned profile (user is None): {profile.id}")
                profile.delete()
                orphaned_count += 1
        except DoesNotExist:
            print(f"❌ Orphaned profile (user doesn't exist): {profile.id}")
            profile.delete()
            orphaned_count += 1
        except Exception as e:
            print(f"❌ Error checking profile {profile.id}: {e}")
            try:
                profile.delete()
                orphaned_count += 1
            except:
                pass
    
    print("\n" + "=" * 60)
    print(f"Cleanup complete!")
    print(f"Valid profiles: {valid_count}")
    print(f"Orphaned profiles removed: {orphaned_count}")
    print("=" * 60)

if __name__ == '__main__':
    cleanup_orphaned_profiles()
