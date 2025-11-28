import sqlite3
import os

db_path = 'db.sqlite3'

if os.path.exists(db_path):
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # Drop the support_tickets table
        cursor.execute("DROP TABLE IF EXISTS support_tickets_supportticket")
        print("Dropped table support_tickets_supportticket")
        
        # Remove the migration history for support_tickets
        cursor.execute("DELETE FROM django_migrations WHERE app='support_tickets'")
        print("Removed migration history for support_tickets")
        
        conn.commit()
        print("Database cleanup successful")
    except Exception as e:
        print(f"Error: {e}")
    finally:
        conn.close()
else:
    print("db.sqlite3 not found")
