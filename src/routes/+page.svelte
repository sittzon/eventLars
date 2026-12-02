<script lang="ts">
    import { onMount } from "svelte";
    import { type Event } from "../api";

    let eventList: Event[] | undefined = $state();

    onMount(async () => {
        try {
            const response = await fetch("/api/eventlist", {
                headers: { "content-type": "application/json" }
            });
            eventList = response.status == 200 ? await response.json() : [];
        } catch {
            eventList = [];
        }
    });
</script>

<section class="hero rise">
    <span class="eyebrow">Hitta en dag som funkar</span>
    <h1>Välkommen till EventLars!</h1>
    {#if eventList && eventList.length > 0}
        <p>Vilket event vill du rösta på?</p>
    {/if}
</section>

{#if !eventList}
    <div class="spinner" aria-label="Laddar"></div>
{:else}
    {#if eventList.length > 0}
        <ul class="events stack">
            {#each eventList as event, i}
                <li class="rise" style="--i:{i + 1}">
                    <a class="card event" href="/{event.guid}">
                        <span class="title">{event.title}</span>
                        <span class="arrow" aria-hidden="true">→</span>
                    </a>
                </li>
            {/each}
        </ul>
    {/if}

    <div class="cta rise" style="--i:{eventList.length + 1}">
        <p class="muted">{#if eventList.length > 0}Eller vill{:else}Vill{/if} du skapa ett eget?</p>
        <a class="btn btn-primary" href="/create">Skapa ett event</a>
    </div>
{/if}

<style>
    .events {
        list-style: none;
        padding: 0;
        margin: 0;
    }
    .event {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        padding: 1.1rem 1.25rem;
        color: var(--ink);
        text-decoration: none;
        transition: transform 0.15s var(--ease-out), border-color 0.15s;
    }
    .event:hover {
        border-color: var(--accent);
    }
    .event:active {
        transform: scale(0.98);
    }
    .title {
        font-size: 1.15rem;
        font-weight: 700;
    }
    .arrow {
        color: var(--accent);
        font-weight: 700;
        transition: transform 0.15s var(--ease-out);
    }
    .event:hover .arrow {
        transform: translateX(4px);
    }
    .cta {
        text-align: center;
        margin-top: 2.5rem;
    }
</style>
