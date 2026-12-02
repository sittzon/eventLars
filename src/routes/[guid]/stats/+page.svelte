<script lang="ts">
    import { onMount } from "svelte";
    import { type Event, type Stats } from "../../../api";
    import { formatDate } from "$lib/format";
    import type { PageData } from './$types';

    let { data }: { data: PageData } = $props();

    let event: Event | undefined = $state();
    let stats: Stats | undefined = $state();

    async function getJson(url: string) {
        const response = await fetch(url, { headers: { 'content-type': 'application/json' } });
        return response.status == 200 ? response.json() : undefined;
    }

    onMount(async () => {
        const [e, s] = await Promise.all([
            getJson("/api/event/" + data.guid),
            getJson("/api/event/" + data.guid + "/stats")
        ]);
        event = e;
        stats = s;
    });

    const score = (i: number) => {
        const s = stats?.datesAndAnswers?.at(i);
        return s ? (s.yes ?? 0) * 2 + (s.maybe ?? 0) : 0;
    };
    let best = $derived.by(() => {
        const scores = (event?.dates ?? []).map((_, i) => score(i));
        const max = Math.max(0, ...scores);
        const winners = scores.map((s) => s === max);
        return max > 0 && winners.some((w) => !w) ? winners : [];
    });
</script>

{#if !event}
    <div class="spinner" aria-label="Laddar"></div>
{:else}
    <section class="hero rise">
        <span class="eyebrow">Resultat</span>
        <h1>{event.title}</h1>
        <p>{event.answers?.length ?? 0} {event.answers?.length === 1 ? "person har" : "personer har"} svarat</p>
    </section>

    <div class="stack">
        {#each event.dates ?? [] as date, index}
            {@const f = formatDate(date)}
            {@const s = stats?.datesAndAnswers?.at(index)}
            {@const total = (s?.yes ?? 0) + (s?.maybe ?? 0) + (s?.no ?? 0)}
            <article class="card row rise" class:best={best[index]} style="--i:{index + 1}">
                <div class="head">
                    <div class="date">
                        <span class="day">{f.day}</span>
                        <span class="month">{f.month}</span>
                    </div>
                    <div class="meta">
                        <span class="weekday">{f.weekday}</span>
                        {#if best[index]}<span class="badge">Bäst hittills</span>{/if}
                    </div>
                    <div class="counts">
                        <span class="yes" title="Ja">{s?.yes ?? 0}</span>
                        <span class="maybe" title="Kanske">{s?.maybe ?? 0}</span>
                        <span class="no" title="Nej">{s?.no ?? 0}</span>
                    </div>
                </div>

                <div class="bar" aria-hidden="true">
                    {#if total > 0}
                        <span class="yes" style="flex:{s?.yes ?? 0}"></span>
                        <span class="maybe" style="flex:{s?.maybe ?? 0}"></span>
                        <span class="no" style="flex:{s?.no ?? 0}"></span>
                    {/if}
                </div>

                {#if s}
                    <dl class="names">
                        {#if s.yesNames?.length}<div><dt class="yes">Ja</dt><dd>{s.yesNames.join(", ")}</dd></div>{/if}
                        {#if s.maybeNames?.length}<div><dt class="maybe">Kanske</dt><dd>{s.maybeNames.join(", ")}</dd></div>{/if}
                        {#if s.noNames?.length}<div><dt class="no">Nej</dt><dd>{s.noNames.join(", ")}</dd></div>{/if}
                    </dl>
                {/if}
            </article>
        {/each}
    </div>

    <p class="center back"><a href="/{event.guid}">← Tillbaka och rösta</a></p>
{/if}

<style>
    .row {
        padding: 1rem 1.1rem;
        transition: border-color 0.2s;
    }
    .row.best {
        border-color: var(--yes);
    }

    .head {
        display: flex;
        align-items: center;
        gap: 0.9rem;
    }
    .date {
        display: grid;
        justify-items: center;
        line-height: 1.05;
        min-width: 2.8rem;
    }
    .day {
        font-size: 1.7rem;
        font-weight: 800;
        letter-spacing: -0.03em;
    }
    .month {
        font-size: 0.75rem;
        font-weight: 700;
        text-transform: uppercase;
        color: var(--accent);
    }
    .meta {
        flex: 1;
        display: grid;
        gap: 0.2rem;
        justify-items: start;
    }
    .weekday {
        font-weight: 700;
        text-transform: capitalize;
    }
    .badge {
        font-size: 0.7rem;
        font-weight: 800;
        text-transform: uppercase;
        letter-spacing: 0.06em;
        color: #fff;
        background: var(--yes);
        padding: 0.15rem 0.5rem;
        border-radius: 999px;
    }

    .counts {
        display: flex;
        gap: 0.35rem;
    }
    .counts span {
        display: grid;
        place-items: center;
        min-width: 2rem;
        height: 2rem;
        padding: 0 0.4rem;
        border-radius: 999px;
        font-weight: 800;
        font-size: 0.9rem;
        color: var(--c);
        background: color-mix(in srgb, var(--c) 14%, transparent);
    }

    .yes { --c: var(--yes); }
    .maybe { --c: var(--maybe); }
    .no { --c: var(--no); }

    .bar {
        display: flex;
        gap: 2px;
        height: 8px;
        margin: 0.9rem 0 0.2rem;
        border-radius: 999px;
        overflow: hidden;
        background: var(--line);
    }
    .bar span {
        background: var(--c);
        transform-origin: left;
        animation: grow 0.45s var(--ease-out) both;
        animation-delay: calc(min(var(--i, 0), 8) * 40ms + 120ms);
    }
    @keyframes grow {
        from { transform: scaleX(0); }
    }

    .names {
        margin: 0.6rem 0 0;
        font-size: 0.9rem;
    }
    .names div {
        display: flex;
        gap: 0.5rem;
        margin-top: 0.25rem;
    }
    .names dt {
        flex: 0 0 4rem;
        font-weight: 700;
        color: var(--c);
    }
    .names dd {
        margin: 0;
        color: var(--muted);
    }

    .back {
        margin-top: 2rem;
    }
</style>
