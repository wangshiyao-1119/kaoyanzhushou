import requests
from bs4 import BeautifulSoup

def fetch_bit_notice():
    url = "https://yz.bit.edu.cn/zszs/sszs/index.htm"
    headers = {
        'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
    }
    try:
        print(f"Fetching {url}...")
        resp = requests.get(url, headers=headers, timeout=10)
        resp.encoding = 'utf-8' # BIT usually uses utf-8 or gbk
        if "调剂" not in resp.text:
             # Try other pages if common
             pass
        
        soup = BeautifulSoup(resp.text, 'html.parser')
        links = soup.find_all('a')
        for link in links:
            text = link.get_text().strip()
            if "调剂" in text:
                href = link.get('href')
                if not href.startswith('http'):
                    href = "https://yz.bit.edu.cn/zszs/sszs/" + href
                print(f"FOUND: {text}")
                print(f"URL: {href}")
                # Fetch first detail
                detail_resp = requests.get(href, headers=headers)
                detail_resp.encoding = 'utf-8'
                print("\n--- CONTENT PREVIEW ---")
                print(detail_resp.text[:2000]) # Show some content for Antigravity to parse
                return
        print("No adjustment link found on the first page.")
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    fetch_bit_notice()
