from fastapi import APIRouter, Path
from bs4 import BeautifulSoup
import requests
import re
from model import Article, SearchRequest
from translate import Translator

article_router = APIRouter()

article_list = []

#https://arxiv.org/search/?
#query=Vision&searchtype=title&abstracts=show&
#order=-announced_date_first&size=50&
#date-date_type=submitted_date&start=0

#крайне грубый перевод, с обрубом слов, требует переработки
def translate_long_text(text, to_lang="ru", chunk_size=400):
    translator = Translator(to_lang=to_lang)
    
    # Разбиваем текст на части
    chunks = [text[i:i+chunk_size] for i in range(0, len(text), chunk_size)]
    
    translations = []
    for chunk in chunks:
        try:
            translation = translator.translate(chunk)
            translations.append(translation)
        except Exception as e:
            #print(f"Ошибка перевода: {e}")
            translations.append(chunk)  # Оставляем оригинал при ошибке
    
    return " ".join(translations)

@article_router.post("/article")
async def add_article(request: SearchRequest) -> dict:
    req = request.req;
    
    article_list.clear()
    index = 0
    pagesAmount = 0
    
    url = "https://arxiv.org/search/cs?query={0}&searchtype=title&abstracts=show&" \
    "order=-announced_date_first&size=50&date-date_type=submitted_date&start={1}".format(req, index)

    response = requests.get(url)
    html_content = response.text

    soup = BeautifulSoup(html_content, 'html.parser')

    pagesAmountAsStr = ""
    searchRes = soup.select_one('.title.is-clearfix').text
    pattern = r'[0-9]*,?[0-9]+'

    match = re.findall(pattern, searchRes)
    if match:
        pagesAmountAsStr = match[-1] #123,45224 || #148
    else:
         return {"message":"No articles with such title!"}    

    #return {"message": pagesAmountAsStr}

    pagesAmountAsStr = pagesAmountAsStr.replace(',','')
    pagesAmount = int(pagesAmountAsStr)
    if (pagesAmount > 10_000):
         pagesAmount = 10_000    

    #return {"message": pagesAmount}

    while (index < pagesAmount):
        url = ("https://arxiv.org/search/?query={0}&searchtype=title&abstracts=show&order=-announced_date_first&size=50&date-date_type=submitted_date&start={1}").format(req, index)
        #https://arxiv.org/search/?query=deer&searchtype=title&abstracts=show&order=-announced_date_first&size=50
        html_content = requests.get(url).text
        soup = BeautifulSoup(html_content, 'html.parser')
        
        contentElements = soup.select_one('ol.breathe-horizontal'
                                      ).select('.arxiv-result')
        

        for contentElem in contentElements:
             id = ''
             title = ''
             authors = []
             abstract = ''
             idText = contentElem.select_one('.list-title.is-inline-block'
                                             ).select_one('a').text
             
             id = idText.replace('arXiv:', '')

             title = contentElem.select_one('.title.is-5.mathjax').text
             title = title.replace('\n', '')
             title = title.strip()

             authorsLinks = contentElem.select_one('p.authors'
                                                   ).select('a')
             
             for au in authorsLinks:
                  authors.append(au.text)

             enText = contentElem.select_one('.abstract-full.mathjax').text
             enText = enText.replace('\n', '');
             enText = enText.replace(' △ Less', '')
             abstract = enText
             #abstract = translate_long_text(enText)
             abstract = abstract.replace('△ Меньше', '')
            
             #return {"message": id + title + abstract + authors[0]}
             #return {"message": id + title + authors + abstract}

             article_list.append({
                  "id": id,
                  "title": title,
                  "authors": authors,
                  "abstract": abstract
             })
             #return {"message": article_list}

        index = index + 50
        
    return {"msg":"Articles was added successfully"}

@article_router.get("/article")
async def retrieve_articles() -> dict:
	return {"articles": article_list}
