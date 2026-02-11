import sys
import os

def check_import(module_name):
    try:
        __import__(module_name)
        print(f"✅ {module_name} is installed.")
        return True
    except ImportError:
        print(f"❌ {module_name} is NOT installed.")
        return False

def main():
    print("--- Checking Environment Setup ---")
    
    # 1. Check Python Version
    print(f"Python Version: {sys.version}")
    
    # 2. Check Dependencies
    required_modules = ['requests', 'bs4', 'supabase', 'dotenv', 'schedule']
    all_installed = all(check_import(m) for m in required_modules)
    
    if not all_installed:
        print("\n⚠️  Some dependencies are missing. Please run:")
        print("pip3 install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple")
    else:
        print("\n✅ All dependencies installed.")

    # 3. Check DB Connection
    print("\n--- Checking Database Connection ---")
    try:
        from db_client import test_connection
        if test_connection():
            print("✅ Database connection successful.")
        else:
            print("❌ Database connection failed.")
    except Exception as e:
        print(f"❌ Error checking DB connection: {e}")

if __name__ == "__main__":
    main()
