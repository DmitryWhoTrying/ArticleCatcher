document.addEventListener('DOMContentLoaded', function () {
	const SearchButton = document.getElementById('Search-Button');
	const SearchTextbox = document.getElementById('Search-Textbox');
	const ResultDiv = document.getElementById('result-div');

	SearchButton.addEventListener('click', () => SearchRequest());

	const searchResult = [];

	async function SearchRequest() {
		//alert("Start search");
		let request = {
			'req': SearchTextbox.value.trim()
		}
		//alert("Did Post");
		const postResponse = await fetch('http://localhost:8000/article', {
			method: 'POST',
			headers: {
				'Content-Type': 'application/json;charset=utf-8'
			},
			body: JSON.stringify(request)
		})

		if (!postResponse.ok) {
			alert("Oшибка HTTP: " + response.status);
			return;
		}

		//console.log("Try get");
		let searchResult = await fetch('http://localhost:8000/article')
		if (searchResult.ok) {
			console.log("GET response OK, parsing JSON...");

			// ВАЖНО: нужно добавить await здесь!
			let res = await searchResult.json(); // <-- ДОБАВЬТЕ await

			console.log("Parsed result:", res);

			searchResult = res.articles;

			UpdateSearchResult(searchResult);
		}
		else {
			alert("Oшибка HTTP: " + response.status);
		}
	}

	function UpdateSearchResult(articleArray) {
		ResultDiv.innerHTML = '';
		if (articleArray.length === 0) {
			alert("К сожалению, не найдено статей по вашему запросу!")
			return;
		}

		articleArray.forEach(article => {
			const articleTitleElem = document.createElement('h3');
			articleTitleElem.className = 'Article-title';
			articleTitleElem.textContent = article.title;

			const articleID = document.createElement('p');
			articleID.className = 'article-ID';
			articleID.textContent = article.id;

			const innerArticleDiv = document.createElement('div');
			innerArticleDiv.className = 'Article-inner';

			innerArticleDiv.appendChild(articleTitleElem);
			innerArticleDiv.appendChild(articleID);

			const ulDiv = document.createElement('div');
			const bText = document.createElement('b'); bText.innerText = "Авторы";
			div.appendChild(bText);

			const ul = document.createElement('ul');
			ul.className = 'Authors';

			article.authors.forEach(author => {
				let li = document.createElement('li');
				li.textContent = author;
				ul.appendChild(li);
			});
			ulDiv.appendChild(ul);
			innerArticleDiv.appendChild(ulDiv);

			const absP = document.createElement('p');
			absP.className = 'abstract';
			absP.innerText = article.abstract;
			innerArticleDiv.appendChild(absP);

			const articleDiv = document.createElement('div');
			articleDiv.className = 'Article';
			articleDIV.appendChild(innerArticleDiv);

			ResultDiv.appendChild(articleDiv);
		});
	}
});