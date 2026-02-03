const { createApp, ref, onMounted } = Vue;

const App = {
  setup() {
    const searchQuery = ref('');
    const articles = ref([]);
    const isLoading = ref(false);
    const error = ref(null);

    // Пример статьи для демонстрации
    const sampleArticle = ref({
      title: 'Пример заголовка',
      id: '0000.00000',
      authors: ['author 1', 'author 2', 'author 3'],
      abstract: 'Немного абстрактной информации по поводу всякого разного и не очень. Данный текст является лишь образцом, позволяющим лучше понять что будет происходить с настоящим абстрактом'
    });

    async function searchArticles() {
      if (!searchQuery.value.trim()) {
        alert('Введите поисковый запрос!');
        return;
      }

      isLoading.value = true;
      error.value = null;

      try {
        // 1. Отправляем POST запрос с поисковым запросом
        const postResponse = await fetch('http://localhost:8000/article', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json;charset=utf-8'
          },
          body: JSON.stringify({ req: searchQuery.value.trim() })
        });

        if (!postResponse.ok) {
          throw new Error(`Ошибка HTTP: ${postResponse.status}`);
        }

        // 2. Получаем результаты поиска
        const getResponse = await fetch('http://localhost:8000/article');

        if (!getResponse.ok) {
          throw new Error(`Ошибка HTTP: ${getResponse.status}`);
        }

        const data = await getResponse.json();

        if (data.articles && data.articles.length > 0) {
          if (data.articles.length > 30) {
            alert("Результат поиска превышает все мыслимые и немыслимые объемы, для удобства выведем только первые 30 записей");
            articles.value = data.articles.slice(0, 30);
          } else {
            articles.value = data.articles;
          }
        } else {
          alert("К сожалению, не найдено статей по вашему запросу!");
          articles.value = [];
        }
      } catch (err) {
        error.value = err.message;
        alert(`Ошибка: ${err.message}`);
        articles.value = [];
      } finally {
        isLoading.value = false;
      }
    }

    // Обработчик нажатия Enter в поле ввода
    function handleKeyPress(event) {
      if (event.key === 'Enter') {
        searchArticles();
      }
    }

    return {
      searchQuery,
      articles,
      isLoading,
      error,
      sampleArticle,
      searchArticles,
      handleKeyPress
    };
  },

  template: `
        <div>
            <h2>Поиск статей по ключевому слову</h2>
            
            <div class="input-block">
                <input 
                    class="input" 
                    type="text" 
                    placeholder="Введите запрос"
                    v-model="searchQuery"
                    @keypress="handleKeyPress"
                    :disabled="isLoading"
                >
                <button 
                    class="button" 
                    @click="searchArticles"
                    :disabled="isLoading || !searchQuery.trim()"
                >
                    {{ isLoading ? 'Поиск...' : 'Найти' }}
                </button>
            </div>
            
            <div>
                <h3>Результаты поиска:</h3>
                
                <!-- Сообщение об ошибке -->
                <div v-if="error" style="color: red; padding: 10px;">
                    Ошибка: {{ error }}
                </div>
                
                <!-- Контейнер для результатов -->
                <div id="result-div">
                    <!-- Пример статьи (показывает, если нет результатов поиска) -->
                    <div v-if="articles.length === 0" class="Article">
                        <div class="Article-inner">
                            <h3 class="Article-title">{{ sampleArticle.title }}</h3>
                            <p class="article-ID">{{ sampleArticle.id }}</p>
                            <div>
                                <b>Авторы:</b>
                                <ul class="Authors">
                                    <li v-for="author in sampleArticle.authors" :key="author">
                                        {{ author }}
                                    </li>
                                </ul>
                            </div>
                            <p class="abstract">{{ sampleArticle.abstract }}</p>
                        </div>
                    </div>
                    
                    <!-- Результаты поиска -->
                    <div v-for="article in articles" :key="article.id" class="Article">
                        <div class="Article-inner">
                            <h3 class="Article-title">{{ article.title }}</h3>
                            <p class="article-ID">{{ article.id }}</p>
                            <div>
                                <b>Авторы:</b>
                                <ul class="Authors">
                                    <li v-for="author in article.authors" :key="author">
                                        {{ author }}
                                    </li>
                                </ul>
                            </div>
                            <p class="abstract">{{ article.abstract }}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `
};

createApp(App).mount('#app');
