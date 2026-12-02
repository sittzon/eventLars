<script lang="ts">
    import { onMount } from "svelte";
    import { type Event, type EventAnswer } from "../../api";
    import { formatDate } from "$lib/format";
    import type { PageData } from './$types';

    let { data }: { data: PageData } = $props();

    type Choice = "yes" | "maybe" | "no";
    const options: { value: Choice; label: string; icon: string }[] = [
        { value: "yes", label: "Ja", icon: "✓" },
        { value: "maybe", label: "Kanske", icon: "?" },
        { value: "no", label: "Nej", icon: "✕" }
    ];

    let event: Event | undefined = $state();
    let choices: Record<string, Choice> = $state({});
    let name = $state("");
    let errorText = $state("");
    let sending = $state(false);

    let answered = $derived(event?.dates?.filter((d) => choices[d]).length ?? 0);
    let total = $derived(event?.dates?.length ?? 0);

    onMount(async () => {
        const response = await fetch("/api/event/" + data.guid, {
            headers: { "content-type": "application/json" }
        });
        if (response.status == 200) {
            event = await response.json();
        }
    });

    async function submitForm(e: SubmitEvent) {
        e.preventDefault();
        if (!event?.dates || !event.guid) return;

        if (answered != total) {
            errorText = "Svara på alla datum innan du skickar in.";
            return;
        }
        if (!name.trim()) {
            errorText = "Skriv ditt namn så vi vet vem du är.";
            return;
        }
        errorText = "";

        const allAnswers: EventAnswer[] = event.dates.map((date) => ({
            date,
            [choices[date]]: true
        }));

        sending = true;
        try {
            const response = await fetch("/api/event/" + data.guid, {
                method: 'POST',
                body: JSON.stringify({ allAnswers, name }),
                headers: { 'content-type': 'application/json' }
            });
            if (response.status == 200) {
                window.location.href = '/thanks';
                return;
            }
            errorText = "Något gick fel, försök igen.";
        } catch {
            errorText = "Något gick fel, försök igen.";
        }
        sending = false;
    }
</script>

{#if !event}
    <div class="spinner" aria-label="Laddar"></div>
{:else}
    <section class="hero rise">
        <span class="eyebrow">Rösta</span>
        <h1>{event.title}</h1>
        {#if event.intro}<p>{event.intro}</p>{/if}
    </section>

    <form onsubmit={submitForm} class="stack">
        <p class="muted center rise" style="--i:1">Vilka datum kan du?</p>

        {#each event.dates ?? [] as date, i}
            {@const f = formatDate(date)}
            <fieldset class="card date-row rise" style="--i:{i + 2}">
                <legend class="sr">{f.full}</legend>
                <div class="date" aria-hidden="true">
                    <span class="day">{f.day}</span>
                    <span class="month">{f.month}</span>
                    <span class="weekday">{f.weekday}</span>
                </div>
                <div class="opts">
                    {#each options as o}
                        <label class="opt {o.value}">
                            <input class="sr" type="radio" name="date-{date}" value={o.value} bind:group={choices[date]} />
                            <span class="face">
                                <span class="icon" aria-hidden="true">{o.icon}</span>
                                <img src="/event.jpg" alt="" width="52" height="52" decoding="async" />
                            </span>
                            <span class="label">{o.label}</span>
                        </label>
                    {/each}
                </div>
            </fieldset>
        {/each}

        <div class="card submit rise" style="--i:{total + 2}">
            <label class="field">
                <span>Ditt namn</span>
                <input class="input" type="text" bind:value={name} autocomplete="name" placeholder="T.ex. Lars" />
            </label>
            <div class="progress" aria-hidden="true">
                <div class="bar" style="transform: scaleX({total ? answered / total : 0})"></div>
            </div>
            <button class="btn btn-primary btn-block" type="submit" disabled={sending}>
                {sending ? "Skickar…" : `Skicka in (${answered}/${total})`}
            </button>
            {#if errorText}<p class="error" role="alert">{errorText}</p>{/if}
        </div>

        <p class="center"><a href="/{event.guid}/stats">Se resultat →</a></p>
    </form>
{/if}

<style>
    .sr {
        position: absolute;
        width: 1px;
        height: 1px;
        margin: -1px;
        padding: 0;
        border: 0;
        overflow: hidden;
        clip: rect(0 0 0 0);
        white-space: nowrap;
    }

    fieldset {
        margin: 0;
        min-width: 0;
    }

    .date-row {
        display: flex;
        align-items: center;
        gap: 0.75rem;
        padding: 0.85rem 0.9rem;
    }

    .date {
        display: grid;
        justify-items: center;
        flex: 0 0 4.2rem;
        line-height: 1.05;
    }
    .day {
        font-size: 1.9rem;
        font-weight: 800;
        letter-spacing: -0.03em;
    }
    .month {
        font-size: 0.8rem;
        font-weight: 700;
        text-transform: uppercase;
        color: var(--accent);
    }
    .weekday {
        font-size: 0.75rem;
        color: var(--muted);
        margin-top: 0.15rem;
    }

    .opts {
        display: flex;
        flex: 1;
        justify-content: space-around;
        gap: 0.25rem;
    }

    .opt {
        --c: var(--yes);
        display: grid;
        justify-items: center;
        gap: 0.3rem;
        cursor: pointer;
        user-select: none;
    }
    .opt.maybe { --c: var(--maybe); }
    .opt.no { --c: var(--no); }

    .face {
        position: relative;
        display: grid;
        place-items: center;
        width: 52px;
        height: 52px;
        border-radius: 50%;
        border: 2px solid var(--line);
        background: var(--bg);
        transition: transform 0.12s var(--ease-out), border-color 0.15s;
    }
    .opt:active .face {
        transform: scale(0.92);
    }

    .icon {
        font-size: 1.2rem;
        font-weight: 800;
        color: var(--c);
        opacity: 0.55;
        transition: opacity 0.15s;
    }

    /* The Lars thumbnail – shown when the option is checked */
    .face img {
        position: absolute;
        inset: 2px;
        width: calc(100% - 4px);
        height: calc(100% - 4px);
        border-radius: 50%;
        object-fit: cover;
        opacity: 0;
        transform: scale(0.4);
        transition: transform 0.22s var(--ease-pop), opacity 0.12s;
    }

    .label {
        font-size: 0.8rem;
        font-weight: 700;
        color: var(--muted);
        transition: color 0.15s;
    }

    input:checked + .face {
        border-color: var(--c);
        box-shadow: 0 0 0 3px color-mix(in srgb, var(--c) 25%, transparent);
    }
    input:checked + .face img {
        opacity: 1;
        transform: scale(1);
    }
    input:checked + .face .icon {
        opacity: 0;
    }
    input:checked ~ .label {
        color: var(--c);
    }
    input:focus-visible + .face {
        outline: 3px solid var(--accent);
        outline-offset: 3px;
    }

    @media (hover: hover) {
        .opt:hover .face { border-color: var(--c); }
        .opt:hover .icon { opacity: 1; }
    }

    .submit {
        padding: 1.1rem;
    }
    .progress {
        height: 4px;
        margin: 1rem 0;
        border-radius: 999px;
        background: var(--line);
        overflow: hidden;
    }
    .bar {
        height: 100%;
        background: var(--accent);
        transform-origin: left;
        transition: transform 0.25s var(--ease-out);
    }

    @media (max-width: 360px) {
        .date { flex-basis: 3.4rem; }
        .face { width: 46px; height: 46px; }
    }
</style>
