import requests
from bs4 import BeautifulSoup
import logging
import time
import random

class AdjustmentCrawler:
    def __init__(self):
        self.logger = logging.getLogger(__name__)
        self.headers = {
            'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
        }
    
    def fetch_page(self, url: str) -> str:
        """
        Fetches a page content using requests with retry logic.
        """
        try:
            # Random delay to be polite
            time.sleep(random.uniform(1, 3))
            
            response = requests.get(url, headers=self.headers, timeout=15)
            response.raise_for_status()
            
            # Handle encoding if necessary
            response.encoding = response.apparent_encoding
            return response.text
            
        except requests.exceptions.RequestException as e:
            self.logger.error(f"Error fetching {url}: {e}")
            return ""

    def parse_chsi_list(self, html: str):
        """
        Parses the search result list from CHSI (YanZhao) website.
        """
        results = []
        if not html:
            return results
            
        soup = BeautifulSoup(html, 'html.parser')
        
        # Look for news lists
        for link in soup.find_all('a', href=True):
            text = link.get_text().strip()
            href = link['href']
            
            # Relaxed filter for MVP to ensure some data is captured
            if "调剂" in text: 
                # Ensure full URL
                if href.startswith('/'):
                    href = f"https://yz.chsi.com.cn{href}"
                    
                results.append({
                    "title": text,
                    "link": href,
                    "source": "CHSI"
                })
        return results

    def parse_university_site(self, html: str, base_url: str):
        """
        Generic parser for university graduate school websites
        """
        results = []
        if not html:
            return results
            
        soup = BeautifulSoup(html, 'html.parser')
        
        # Look for news lists
        for link in soup.find_all('a', href=True):
            text = link.get_text().strip()
            href = link['href']
            
            # Filter for keywords
            keywords = ["调剂", "补录", "缺额"]
            if any(k in text for k in keywords):
                 if not href.startswith('http'):
                     if href.startswith('/'):
                         href = base_url + href
                     else:
                         href = base_url + '/' + href
                         
                 results.append({
                    "title": text,
                    "link": href,
                    "source": "University"
                })
        return results
