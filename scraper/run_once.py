from main import run_scraper_job
import logging

if __name__ == "__main__":
    # Ensure logs are visible
    logging.getLogger().setLevel(logging.INFO)
    print("Starting one-time scraper run...")
    run_scraper_job()
    print("One-time run completed.")
