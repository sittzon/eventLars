<script lang="ts">
    let { children } = $props();
</script>

<header class="topbar">
    <a href="/" class="brand">
        <img src="/event.jpg" alt="" width="28" height="28" />
        <span>EventLars</span>
    </a>
    <a href="/create" class="new">+ Nytt event</a>
</header>

<main class="page">
    {@render children()}
</main>

<style>
    .topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        max-width: 560px;
        margin: 0 auto;
        padding: 0.9rem 1rem 0;
    }
    .brand {
        display: inline-flex;
        align-items: center;
        gap: 0.5rem;
        font-weight: 800;
        letter-spacing: -0.02em;
        color: var(--ink);
        text-decoration: none;
    }
    .brand img {
        border-radius: 50%;
        object-fit: cover;
    }
    .new {
        font-size: 0.9rem;
        font-weight: 700;
        text-decoration: none;
        padding: 0.4rem 0.8rem;
        border-radius: 999px;
        border: 1px solid var(--line);
        color: var(--ink);
    }
</style>
