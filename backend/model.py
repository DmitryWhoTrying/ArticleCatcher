from pydantic import BaseModel
from typing import List

class Article(BaseModel):
  id: str
  title: str
  authors: List[str]
  abstract: str


class SearchRequest(BaseModel):
    req: str