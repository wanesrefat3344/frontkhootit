<script setup>
import { ref } from 'vue'
const missing = ref(false)
</script>
<template><img v-if="!missing" :src="'/logo.png'" alt="" class="object-contain" @error="missing = true"></template>
