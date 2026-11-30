from uuid import uuid4
from src.fetcher import Fetcher
from src.db import MongoDBClient

import time, traceback
import requests


db = MongoDBClient("raw_metadata")
client = Fetcher()


# recommended = client.get_recommended_by_month()
# if recommended is not None: 
# db.save_raw(recommended["data"][0])

while True:
  try:
    res = client.get_latest_updated( limit=10)

    for manga in res["data"]:
      chapter_id = manga["attributes"].get("latestUploadedChapter")
      if not chapter_id:
          continue  # skip if no chapter info
      
      # fetch chapter details
      try:
          chapter_resp = requests.get(f"https://api.mangadex.org/chapter/{chapter_id}", timeout=10)
          chapter_resp.raise_for_status()
          chapter_data = chapter_resp.json()["data"]
          publish_at = chapter_data["attributes"].get("publishAt")

          # update value in dict
          manga["attributes"]["latestUploadedChapter"] = publish_at

          # save to db
          db.save_raw(manga)
      except Exception as e:
          print(f"⚠️ failed to fetch chapter {chapter_id}: {e}")
    # print("✨ Updated batch ok~")
  
  except Exception:
        print("⚠️ Error happened, will retry in a minute~")
        traceback.print_exc()

  finally:
    # Wait 1 min til next call
    time.sleep(60)

