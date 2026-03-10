<script setup lang="ts">
import { onMounted, reactive } from 'vue';
import type { User } from '../types';
import { useRoute, useRouter } from 'vue-router';
import { Routes } from '../main';
import { API } from '../api';
import TodoList from '../components/TodoList.vue';

const router = useRouter();
const route = useRoute();

const user: Partial<User> = reactive({});

const onLogoutBtnClick = () => {
  localStorage.removeItem('userId');
  router.push(Routes.LOGIN);
};

onMounted(async () => {
  try {
    const res = await API.get(`/users?id=${route.params.id}`);
    Object.assign(user, res.data[0]);
  } catch (error) {
    console.error(error);
  }
});
</script>

<template>
  <div class="user-page">
    <div class="container">
      <div v-if="user.address && user.company" class="user-meta">
        <h1>{{ user.name }}</h1>
        <p class="subttl">{{ user.username }}</p>

        <dl>
          <dt>Phone:</dt>
          <dd>
            <a :href="`tel:${user.phone}`">{{ user.phone }}</a>
          </dd>
          <dt>Email:</dt>
          <dd>
            <a :href="`mailto:${user.email}`">{{ user.email }}</a>
          </dd>
          <dt>Website:</dt>
          <dd>
            <a :href="user.website" target="_blank" rel="nofollow noopener">{{ user.website }}</a>
          </dd>
          <dt>Address:</dt>
          <dd>
            {{ user.address.zipcode }}, {{ user.address.city }}, {{ user.address.street }},
            {{ user.address.suite }}
          </dd>
          <dt>Company:</dt>
          <dd>{{ user.company.name }}, {{ user.company.catchPhrase }}</dd>
        </dl>

        <button class="button" @click="onLogoutBtnClick">Logout</button>
      </div>

      <TodoList />
    </div>
  </div>
</template>

<style lang="scss" scoped>
.user-page {
  padding-top: 30px;
  padding-bottom: 30px;
}

.user-meta {
  background-color: #c4c4c4;
  border-radius: 5px;
  padding: 15px 25px 30px;

  margin-bottom: 30px;

  > .loader {
    display: block;
    margin: auto;
  }

  dl {
    display: flex;
    flex-wrap: wrap;
  }

  dt,
  dd {
    margin-bottom: 10px;
  }

  dt {
    width: 100px;
    font-weight: 700;
  }

  dd {
    width: calc(100% - 100px);
  }
}

.subttl {
  font-size: 1.5rem;
  font-weight: 700;
  margin-bottom: 30px;
}
</style>
