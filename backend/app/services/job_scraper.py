import httpx
from playwright.async_api import async_playwright

HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/120.0.0.0 Safari/537.36"
    )
}

async def scrape_with_httpx(url: str) -> str:
    #Fetches raw HTML quickly for non-JS websites.
    async with httpx.AsyncClient(headers=HEADERS, timeout=15) as client:
        response = await client.get(url)
        response.raise_for_status()
        return response.text
    
async def scrape_with_playwright(url: str) -> str:
    #Heavy duty for js websites, It Visits the page and extract all data from there
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        page = await browser.new_page()

        await page.set_extra_http_headers(HEADERS)

        await page.goto(url, wait_until="networkidle", timeout=30000)

        await page.wait_for_timeout(2000)

        content = await page.inner_text("body")
        await browser.close()
        return content
    
async def scrape_job_page(url: str) -> str:
    #Here it will go for the fast method first and then if it fallbacks then go for playwright method
    try:
        raw_html = await scrape_with_httpx(url)

        if len(raw_html.strip()) < 500:
            raise ValueError("Page too short, likely needs JavaScript")

        return raw_html

    except Exception:
        content = await scrape_with_playwright(url)
        return content