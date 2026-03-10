<script setup lang="ts">
import { ref } from 'vue';
import { API } from '../api';
import type { Todo } from '../types';

const emit = defineEmits(['addNewTodo']);

const title = ref('');
const userId = ref('');

const onSubmit = async () => {
  if (!title.value || !userId.value) return;

  try {
    const res = await API.post('/todos', {
      userId: userId.value,
      title: title.value,
    });

    const newTodo = res.data as Todo;
    emit('addNewTodo', newTodo);

    title.value = '';
    userId.value = '';
  } catch (error) {
    console.error(error);
  }
};
</script>

<template>
  <div class="create-todo">
    <form class="form" @submit.prevent="onSubmit">
      <div class="form-top"><h2>Create todo</h2></div>
      <div class="form-body">
        <div class="form-field">
          <input class="input" type="text" placeholder="User id" v-model="userId" />
        </div>

        <div class="form-field">
          <input class="input" type="text" placeholder="Title" v-model="title" />
        </div>

        <div class="form-field is-btn">
          <button class="button" type="submit" :disabled="!userId || !title">Add</button>
        </div>
      </div>
    </form>
  </div>
</template>
