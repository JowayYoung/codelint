<template>
	<div class="card">
		<h2 class="card__title">{{title}}</h2>
		<p class="card__body">{{body}}</p>
	</div>
</template>

<style scoped>
.card {
	padding: 1rem;
	border-radius: 0.5rem;
	background-color: #fff;
}
</style>

<script setup lang="ts">
const title = "Codelint";

const body = "样例组件";
</script>