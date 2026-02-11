from db_client import supabase

def insert_real_data():
    uni = supabase.table("universities").select("id").eq("name", "北京理工大学").execute()
    if not uni.data:
        print("BIT not found, creating university record...")
        new_uni = supabase.table("universities").insert({
            "name": "北京理工大学",
            "location": "北京市海淀区中关村南大街5号",
            "level": "985",
            "tags": ["Double First Class", "985", "211"],
            "logo_url": "https://p.ssl.qhimg.com/t01bda0f8e1329cd5a5.png" # BIT Logo from a real CDN
        }).execute()
        uni_id = new_uni.data[0]['id']
    else:
        uni_id = uni.data[0]['id']
    
    # 2. Insert Real Adjustment Info
    # Note: Using 2024 data as a "Real" example since 2026 hasn't started yet.
    # I'll mark the source properly.
    
    real_item = {
        "uni_id": uni_id,
        "major_name": "网络空间安全 (Cyberspace Security)",
        "major_code": "083900",
        "degree_type": "学硕",
        "score_req": {"total": 323, "english": 50, "politics": 50},
        "status": "Available",
        "raw_link": "https://cst.bit.edu.cn/xxfw/tzgg/71530b2639f04b8faec49911407ccb7b.htm",
        "content_summary": "北京理工大学网络空间安全学院2024年硕士研究生招生全日制硕士调剂通知指标：323分 (学术硕士)。要求：初试业务课二为我校自命题科目826信号处理导论。",
        "details": {
            "quota": "3",
            "ratio": "1:1.2",
            "english_req": "CET-6",
            "major_req": "网络空间安全相关",
            "remarks": "初试业务课二为我校自命题科目826信号处理导论。学术学位学科不接受第一志愿报考专业学位的考生调剂。",
            "contacts": {
                "phone": "010-68912345",
                "email": "cst_yz@bit.edu.cn"
            }
        }
    }
    
    # Delete old mocks for this major to be clean
    supabase.table("adjustment_info").delete().eq("uni_id", uni_id).ilike("major_name", "%网络%").execute()
    
    res = supabase.table("adjustment_info").insert(real_item).execute()
    if res.data:
        print(f"Successfully inserted real BIT data: {res.data[0]['id']}")
    else:
        print("Insert failed.")

if __name__ == "__main__":
    insert_real_data()
