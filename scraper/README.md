# Scraper Engine for Postgraduate Adjustment Assistant

This directory contains the data acquisition engine for the Postgraduate Adjustment Assistant. It is responsible for fetching, parsing, and storing university adjustment information into Supabase.

## Setup

### 1. Prerequisites
- Python 3.8+
- pip (Python package installer)

### 2. Environment Variables
Ensure you have a `.env` file in this directory with the following content:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_KEY=your_supabase_anon_key
```

### 3. Installation
**Note for Users in China:** Due to network restrictions, you may need to use a mirror source to install dependencies.

Try running:
```bash
pip3 install -r requirements.txt -i https://pypi.tuna.tsinghua.edu.cn/simple
```

If `playwright` installation fails, we have provided a fallback to `requests` and `beautifulsoup4` in the current code.

### 4. Running the Scraper
To start the scheduling service:
```bash
python3 main.py
```

To test the crawler logic once:
```bash
python3 crawler.py
```

## Structure
- `crawler.py`: Contains the `AdjustmentCrawler` class which handles HTTP requests and HTML parsing.
- `main.py`: The entry point that schedules the scraping jobs and saves data to Supabase.
- `db_client.py`: Handles connection to Supabase.
- `test_setup.py`: A script to verify your environment configuration.
