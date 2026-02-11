from db_client import supabase
import logging

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    
    print("--- Checking Universities ---")
    unis = supabase.table("universities").select("*").execute()
    print(f"Count: {len(unis.data)}")
    for u in unis.data[:5]:
        print(f" - {u.get('name')} ({u.get('level')})")

    print("\n--- Checking Adjustment Info ---")
    adj = supabase.table("adjustment_info").select("*").execute()
    print(f"Count: {len(adj.data)}")
    for a in adj.data[:3]:
        print(f" - {a.get('major_name')} (Score Req: {a.get('score_req')})")

    print("\n--- Testing Matching RPC ---")
    try:
        rpc_res = supabase.rpc('get_recommendations', {
            'filter_major_prefix': None, 
            'user_total_score': 380, 
            'user_english_score': 70, 
            'user_politics_score': 70
        }).execute()
        print(f"RPC Result Count: {len(rpc_res.data)}")
        for r in rpc_res.data[:3]:
            print(f" - Recommended: {r.get('uni_name')} | Score: {r.get('match_score')}")
    except Exception as e:
        print(f"RPC Verification Failed: {e}")
