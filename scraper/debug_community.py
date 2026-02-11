from db_client import supabase
import uuid

def test_submission():
    # Try to find a valid user and uni
    user = supabase.table("profiles").select("id").limit(1).execute()
    uni = supabase.table("universities").select("id").limit(1).execute()
    
    if not user.data:
        print("Error: No profiles found. RLS might be blocking or table is empty.")
        return
    if not uni.data:
        print("Error: No universities found.")
        return
        
    user_id = user.data[0]['id']
    uni_id = uni.data[0]['id']
    
    print(f"Attempting insert with user_id: {user_id}, uni_id: {uni_id}")
    
    try:
        res = supabase.table("community_posts").insert({
            "user_id": user_id,
            "uni_id": uni_id,
            "content": "Test post from debug script"
        }).execute()
        print("Insert successful!")
    except Exception as e:
        print(f"Insert failed: {e}")

if __name__ == "__main__":
    test_submission()
