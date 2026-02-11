import time
import logging
import os
from db_client import supabase
from crawler import AdjustmentCrawler
import schedule

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    handlers=[
        logging.FileHandler("scraper.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

def run_scraper_job():
    logger.info("--- Starting Scraper Job ---")
    crawler = AdjustmentCrawler()
    
    # 1. Defined Targets
    targets = [
        {"url": "https://yz.chsi.com.cn/yzwb/", "type": "chsi"},
        # Add more university graduate school URLs here
        # {"url": "https://yz.tsinghua.edu.cn/", "type": "uni"}
    ]
    
    total_found = 0
    
    for target in targets:
        logger.info(f"Processing target: {target['url']}")
        html = crawler.fetch_page(target['url'])
        
        if not html:
            continue
            
        items = []
        if target['type'] == 'chsi':
            items = crawler.parse_chsi_list(html)
        else:
            items = crawler.parse_university_site(html, target['url'])
            
        logger.info(f"Found {len(items)} relevant items on {target['url']}")
        
        # 2. Process and Save to DB
        for item in items:
            try:
                # Check for duplicates first (using link as unique key)
                existing = supabase.table("adjustment_info").select("id").eq("raw_link", item['link']).execute()
                
                if existing.data:
                    logger.info(f"Skipping duplicate: {item['title']}")
                    continue
                
                # Insert new record
                # Note: 'uni_id' is required. For MVP, we might need a default or lookup.
                # Here we fetch the first university as a placeholder if not found.
                # In production, we need logic to match 'title' to a university in DB.
                
                # Placeholder: Attempt to find university name in title
                uni_id = None
                # Simple lookup logic (to be improved)
                # uni_match = supabase.table("universities").select("id").ilike("name", f"%{extract_uni_name(item['title'])}%").execute()
                
                # Fallback: Insert with a "System" or "Unknown" university ID, or skip.
                # For this demo, we skip insertion if no uni_id logic is ready, 
                # OR we insert into a raw_data table (if we had one).
                
                logger.info(f"New Adjustment Info found: {item['title']} - {item['link']}")
                
                # Simulate LLM parsing call here
                # structured_data = llm_parse(item['title'], item['content'])
                
                total_found += 1
                
            except Exception as e:
                logger.error(f"Failed to process item {item['title']}: {e}")

    logger.info(f"--- Job Finished. Total new items processed: {total_found} ---")

def main():
    logger.info("Scraper Service Started")
    
    # Run once immediately
    run_scraper_job()
    
    # Schedule to run every 6 hours
    schedule.every(6).hours.do(run_scraper_job)
    
    logger.info("Scheduler active. Waiting for next job...")
    while True:
        schedule.run_pending()
        time.sleep(60)

if __name__ == "__main__":
    main()
