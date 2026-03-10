<script setup lang="ts">
import { debounce } from 'throttle-debounce';
import { onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { TodoFilters, type Todo, type User } from '../types';
import { API } from '../api';
import CreateTodo from './CreateTodo.vue';

const router = useRouter();
const route = useRoute();

const filter = ref(route.query.filter || 'placeholder');
const filterUser = ref(route.query.filterUser || 'placeholder');
const searchValue = ref(route.query.search || '');
const isLoading = ref(true);
const todosList = ref<Array<Todo>>([]);
const todosListFull = ref<Array<Todo>>([]);
const users = ref<Array<User>>([]);

const fetchTodos = async (filter: string = '') => {
  try {
    const res = await API.get(`todos${filter}`);
    return res.data as Array<Todo>;
  } catch (error) {
    return [];
  }
};

const fetchUsers = async () => {
  try {
    const res = await API.get('/users');
    users.value = res.data;
  } catch (error) {
    console.error(error);
  }
};

const onFavoriteChange = (e: Event) => {
  const checkbox = e.target as HTMLInputElement;

  const id = Number(checkbox.value);

  todosList.value = todosList.value.map(todo => ({
    ...todo,
    favorite: todo.id === id ? checkbox.checked : todo.favorite,
  }));
  todosListFull.value = todosListFull.value.map(todo => ({
    ...todo,
    favorite: todo.id === id ? checkbox.checked : todo.favorite,
  }));

  const prevFavorites = localStorage.getItem('favoritesTodos');
  let favorites: number[] = prevFavorites ? JSON.parse(prevFavorites).concat() : [];
  checkbox.checked ? favorites.push(id) : (favorites = favorites.filter(f => f !== id));
  localStorage.setItem('favoritesTodos', JSON.stringify(favorites));
};

const setFavorites = (list: Array<Todo>) => {
  const favoritesIt = localStorage.getItem('favoritesTodos');
  const favorites: number[] | null = favoritesIt && JSON.parse(favoritesIt);
  if (favorites && favorites.length > 0) {
    list = list.map(todo => ({
      ...todo,
      favorite: favorites.includes(todo.id),
    }));
  }

  return list;
};

const onQueryChange = async () => {
  const { filter, filterUser, search } = route.query;

  const addQueryVal = (prev: string, newKey: string, newVal: string) => {
    return prev.length === 0 ? `?${newKey}=${newVal}` : `${prev}&${newKey}=${newVal}`;
  };

  let query = '';

  if (filter || filterUser) query = '?';

  switch (filter) {
    case TodoFilters.ALL:
      query += '';
      break;
    case TodoFilters.COMPLETED:
      query += 'completed=true';
      break;
    case TodoFilters.UNCOMPLETED:
      query += 'completed=false';
      break;

    default:
      query = '';
      break;
  }

  if (filterUser) {
    query = addQueryVal(query, 'userId', filterUser.toString());
  }

  isLoading.value = true;
  const todos =
    filter === TodoFilters.FAVORITES
      ? todosListFull.value.filter(todo => todo.favorite)
      : filter
        ? await fetchTodos(query)
        : todosListFull.value;

  todosList.value = setFavorites(todos);

  if (filterUser) {
    todosList.value = todosList.value.filter(
      todo => todo.userId.toString() === filterUser.toString()
    );
  }

  if (search) {
    todosList.value = todosList.value.filter(todo => todo.title.includes(search.toString()));
  }

  isLoading.value = false;
};

const debouncedSearchInput = debounce(1000, (val: string) => {
  if (!val) {
    const q = { ...route.query };
    delete q.search;
    router.replace({ query: q });
    return;
  }
  router.push({ query: { ...route.query, search: val } });
});

onMounted(async () => {
  await fetchUsers();
  todosList.value = await fetchTodos();
  todosList.value = setFavorites(todosList.value);
  todosListFull.value = todosList.value.concat();
  isLoading.value = false;
  onQueryChange();
});

const deleteQuery = (prop: string) => {
  const q = { ...route.query };
  delete q[prop];
  router.replace({ query: q });
};

const addNewTodo = (newTodo: Todo) => {
  todosList.value.unshift({ ...newTodo, favorite: false, completed: false });
  todosListFull.value.unshift({ ...newTodo, favorite: false, completed: false });
};

watch(
  () => filter.value,
  val => {
    if (val === 'placeholder' || val === TodoFilters.ALL) {
      deleteQuery('filter');
      return;
    }

    router.push({ query: { ...route.query, filter: val } });
  }
);

watch(
  () => filterUser.value,
  val => {
    if (val === 'placeholder' || val === 'All') {
      deleteQuery('filterUser');
      return;
    }
    router.push({ query: { ...route.query, filterUser: val } });
  }
);

watch(
  () => searchValue.value,
  val => {
    debouncedSearchInput(val as string);
  }
);

watch(
  () => route.query,
  () => {
    onQueryChange();
  }
);
</script>

<template>
  <div>
    <CreateTodo @addNewTodo="addNewTodo" />

    <div class="todo-wrap">
      <div class="top">
        <select class="select" v-model="filter">
          <option value="placeholder" hidden disabled>Filter</option>
          <option value="All">All</option>
          <option value="Completed">Completed</option>
          <option value="Uncompleted">Uncompleted</option>
          <option value="Favorites">Favorites</option>
        </select>

        <select class="select" v-if="users.length > 0" v-model="filterUser">
          <option value="placeholder" hidden disabled>Filter by user</option>
          <option value="All">All</option>
          <option v-for="user in users" :key="user.id" :value="user.id">{{ user.id }}</option>
        </select>

        <input class="input" type="search" placeholder="Search todo" v-model="searchValue" />
      </div>

      <div class="list-wrap" :class="{ 'is-loading': isLoading }">
        <ul v-if="todosList.length > 0" class="list">
          <li v-for="todo in todosList" :key="todo.id" class="todo-card">
            <p class="title">{{ todo.title }}</p>
            <div><strong>Completed:</strong> {{ todo.completed }}</div>
            <label class="checkbox"
              ><strong>Favorite:</strong>
              <input
                type="checkbox"
                :value="todo.id"
                @change="onFavoriteChange"
                :checked="todo.favorite"
              />
            </label>
          </li>
        </ul>

        <p v-else>There are no items with the chosen parameters.</p>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
.todo-wrap {
  .loader {
    display: block;
    margin: auto;
  }
}

.top {
  display: flex;
  flex-direction: column;
  gap: 10px;

  background: #c4c4c4;
  border-radius: 5px;
  padding: 15px 25px;
  margin-bottom: 15px;

  @media (min-width: 768px) {
    flex-direction: row;
    align-items: center;

    .select {
      width: 150px;
    }

    .input {
      width: 300px;
    }
  }
}

.list-wrap {
  position: relative;
  min-height: 200px;

  > .loader {
    position: absolute;
    z-index: 1;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
  }

  &.is-loading {
    &::before {
      content: '';
      position: absolute;
      z-index: 0;
      top: 0;
      bottom: 0;
      left: 0;
      right: 0;
      background-color: rgba(#000, 0.3);
    }
  }
}

.list {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 15px;

  @media (min-width: 768px) {
    grid-template-columns: 1fr 1fr 1fr;
  }
}

.todo-card {
  background-color: #c4c4c4;
  border-radius: 5px;
  padding: 10px;

  .title {
  }
}

.checkbox {
  display: inline-flex;
  align-items: flex-end;
  gap: 5px;
  cursor: pointer;

  input {
    margin-bottom: 3px;
    cursor: pointer;
  }
}

.create-todo {
  margin-bottom: 30px;
}
</style>
