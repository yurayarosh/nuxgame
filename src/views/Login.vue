<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRouter } from 'vue-router';
import { Routes } from '../main';
import { API } from '../api';
import type { User } from '../types';

const router = useRouter();

const username = ref('');
const phone = ref('');
const isTouched = ref(false);
const hasError = ref(false);
const isValid = computed(() => username.value.length > 0 && phone.value.length > 0);

watch(
  () => username.value,
  (val, prevVal) => {
    const res = /^[a-zA-Z_.\-]+$/.test(val);
    if (!res) {
      username.value = val.length === 0 ? '' : prevVal;
    }
  }
);

watch(
  () => phone.value,
  (val, prevVal) => {
    const res = /^[0-9+#() x\-]*$/.test(val);
    if (!res) {
      phone.value = val.length === 0 ? '' : prevVal;
    }
  }
);

const findUser = async () => {
  try {
    const res = await API.get(`/users?username=${username.value}&phone=${phone.value}`);
    return (res.data as Array<User>)[0] || null;
  } catch {
    return null;
  }
};

const onSubmit = async () => {
  isTouched.value = true;
  if (!isValid.value) return;

  const user = await findUser();

  if (!user) {
    hasError.value = true;
  } else {
    hasError.value = false;
    localStorage.setItem('userId', user.id.toString());
    router.push(`${Routes.USER}/${user.id}`);
  }
};
</script>

<template>
  <div class="form-fullpage">
    <form class="form" @submit.prevent="onSubmit">
      <div class="form-top">description</div>

      <div class="form-body">
        <p>description</p>

        <div class="form-field">
          <input class="input" placeholder="Username" v-model="username" />
        </div>
        <div class="form-field">
          <input class="input" placeholder="Phone Number" v-model="phone" />
        </div>
        <div v-show="hasError" class="form-field is-error">User not found</div>
        <div class="form-field is-btn">
          <button class="button" type="submit" :disabled="!isValid">Login</button>
        </div>
      </div>
    </form>
  </div>
</template>

<style lang="scss" scoped>
.form-fullpage {
  display: flex;

  position: fixed;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 10;

  background-color: rgba(#000, 0.5);
  padding: 15px;
  overflow: auto;

  .form {
    margin: auto;
    width: 100%;
    max-width: 447px;
  }
}
</style>
