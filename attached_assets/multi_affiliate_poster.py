import requests
import time
import random
from bs4 import BeautifulSoup

# === CONFIGURATION ===
FACEBOOK_PAGE_ID = '123456789012345'  # <<< your real Facebook Page ID
FACEBOOK_ACCESS_TOKEN = 'EAABsbCS1i...your_long_token_here'  # <<< your real access token
AMAZON_AFFILIATE_TAG = 'bestcollec00b-20'
MAX_POSTS_PER_RUN = 3

# === Admitad Store API (already working for you) ===
ADMITAD_STORE_API_URL = 'https://store.admitad.com/api/coupons/website/22/?limit=5'
ADMITAD_AUTH_HEADER = 'Basic b2ZvUU96T2tGcUFOUDQxZWY3OXlDa29DSTFBYXlrOk14aEdFUWp3cVRDYjZrQTRzeXBpTTB0WUFVR0VyYw=='  # <<< your working Base64 auth

# === Impact API Credentials ===
IMPACT_ACCOUNT_SID = 'your_impact_sid_here'  # <<< Replace
IMPACT_AUTH_TOKEN = 'your_impact_token_here'  # <<< Replace
IMPACT_PARTNER_ID = 'your_impact_partner_id_here'  # <<< Replace

HEADERS = {'User-Agent': 'Mozilla/5.0'}

TEMPLATES = [
    "Check out this trending product: {title}!\nGet it here: {link}",
    "Hot pick alert: {title}\nBuy now: {link}",
    "Top deal: {title}\nGrab yours: {link}",
]

def post_to_facebook(message, link):
    url = f'https://graph.facebook.com/v12.0/{FACEBOOK_PAGE_ID}/feed'
    params = {
        'message': message,
        'link': link,
        'access_token': FACEBOOK_ACCESS_TOKEN
    }
    response = requests.post(url, data=params)
    print("Facebook Post:", response.json())

def fetch_amazon():
    url = 'https://www.amazon.in/gp/movers-and-shakers'
    response = requests.get(url, headers=HEADERS)
    soup = BeautifulSoup(response.text, 'html.parser')
    products = []

    for item in soup.select('.zg-item-immersion')[:5]:
        title_el = item.select_one('.p13n-sc-truncate')
        link_el = item.select_one('a.a-link-normal')
        if title_el and link_el:
            title = title_el.get_text(strip=True)
            raw_link = 'https://www.amazon.in' + link_el['href'].split('?')[0]
            affiliate_link = f"{raw_link}?tag={AMAZON_AFFILIATE_TAG}"
            products.append({'title': title, 'link': affiliate_link})
    return products

def fetch_admitad():
    headers = {
        "Authorization": ADMITAD_AUTH_HEADER,
        "Content-Type": "application/x-www-form-urlencoded"
    }
    response = requests.get(ADMITAD_STORE_API_URL, headers=headers)
    results = []

    try:
        data = response.json()
        for item in data.get("results", []):
            title = item.get("name")
            link = item.get("goto")
            if title and link:
                results.append({"title": title, "link": link})
    except Exception as e:
        print("Admitad error:", e)
    return results

def fetch_impact():
    url = f"https://api.impact.com/Mediapartners/{IMPACT_PARTNER_ID}/ProductFeeds"
    response = requests.get(url, auth=(IMPACT_ACCOUNT_SID, IMPACT_AUTH_TOKEN))
    products = []
    try:
        if response.status_code != 200:
            print("Impact error:", response.text)
            return []
        items = response.json().get("ProductFeeds", [])[:5]
        for item in items:
            title = item.get("Name") or "Impact Product"
            link = item.get("TrackingLink") or item.get("DestinationURL")
            if link:
                products.append({"title": title, "link": link})
    except Exception as e:
        print("Impact parse error:", e)
    return products

def main():
    all_products = []

    print("Fetching Amazon...")
    all_products += fetch_amazon()

    print("Fetching Admitad...")
    all_products += fetch_admitad()

    print("Fetching Impact...")
    all_products += fetch_impact()

    random.shuffle(all_products)
    posted = 0

    for product in all_products:
        if posted >= MAX_POSTS_PER_RUN:
            break
        message = random.choice(TEMPLATES).format(title=product['title'], link=product['link'])
        post_to_facebook(message, product['link'])
        posted += 1
        wait = random.randint(300, 600)
        print(f"Waiting {wait // 60} minutes...")
        time.sleep(wait)

if __name__ == "__main__":
    main()