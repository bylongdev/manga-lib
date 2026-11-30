import requests


class DataProcessor():

  def __init__(self, manga: dict):
    self.manga = manga



  def get_latest_uploaded_chapter(self):
    chapter_id = self.manga["attributes"].get("latestUploadedChapter")

    if not chapter_id:
      return
    
    try:
      chapter_resp = requests.get(f"https://api.mangadex.org/chapter/{chapter_id}", timeout=10)
      chapter_resp.raise_for_status()
      chapter_data = chapter_resp.json()["data"]
      publish_at = chapter_data["attributes"].get("publishAt")

      self.manga["attributes"]["latestUploadedChapter"] = publish_at
      print(f"Sucessfully update latest chapter!")

    except Exception as e:
      print(f"⚠️ failed to fetch chapter {chapter_id}: {e}")


  
  def get_chapters(self):
    manga_id = self.manga.get("id")

    if not manga_id:
      return
    
    """ try:
      res = requests.get(f"https://api.mangadex.org/manga/{manga_id}/aggregate")
      res.ra """

  def process(self):
    
    # Get latestUpLoadedChapter
    self.get_latest_uploaded_chapter()


    # Get Chapter, Volume

