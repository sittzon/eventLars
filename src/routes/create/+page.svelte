<script lang="ts">
    let eventTitle = $state("");
    let eventDescription = $state("");
    let eventDates: string[] = $state([""]);
    let sending = $state(false);
    let errorText = $state("");

    async function createEvent(e: SubmitEvent) {
        e.preventDefault();
        sending = true;
        errorText = "";
        try {
            const response = await fetch("/api/event/create", {
                method: "POST",
                headers: { "content-type": "application/json" },
                body: JSON.stringify({ title: eventTitle, intro: eventDescription, dates: eventDates })
            });
            const data = await response.json();
            if (data && data.guid) {
                window.location.href = "/" + data.guid;
                return;
            }
            errorText = "Kunde inte skapa eventet, försök igen.";
        } catch {
            errorText = "Kunde inte skapa eventet, försök igen.";
        }
        sending = false;
    }
</script>

<section class="hero rise">
    <span class="eyebrow">Nytt event</span>
    <h1>Skapa event</h1>
    <p>Välj några datum så får alla rösta på vad som passar.</p>
</section>

<form onsubmit={createEvent} class="card form rise" style="--i:1">
    <label class="field">
        <span>Titel</span>
        <input class="input" type="text" placeholder="T.ex. Lars fyller år" bind:value={eventTitle} required />
    </label>

    <label class="field">
        <span>Beskrivning</span>
        <textarea class="input" placeholder="Vad, var och varför?" bind:value={eventDescription} required></textarea>
    </label>

    <div class="field">
        <span>Datum</span>
        <ul class="dates">
            {#each eventDates as _, index}
                <li class="date-item">
                    <input class="input" type="date" aria-label="Datum {index + 1}" bind:value={eventDates[index]} required />
                    {#if eventDates.length > 1}
                        <button
                            type="button"
                            class="remove"
                            aria-label="Ta bort datum"
                            onclick={() => (eventDates = eventDates.filter((_, i) => i !== index))}>✕</button>
                    {/if}
                </li>
            {/each}
        </ul>
        <button type="button" class="btn btn-ghost btn-block add" onclick={() => (eventDates = [...eventDates, ""])}>
            + Lägg till datum
        </button>
    </div>

    <button class="btn btn-primary btn-block" type="submit" disabled={sending}>
        {sending ? "Skapar…" : "Skapa event"}
    </button>
    {#if errorText}<p class="error" role="alert">{errorText}</p>{/if}
</form>

<style>
    .form {
        display: grid;
        gap: 1.1rem;
        padding: 1.25rem;
    }
    .dates {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        gap: 0.5rem;
    }
    .date-item {
        display: flex;
        gap: 0.5rem;
        animation: rise 0.22s var(--ease-out) both;
    }
    .remove {
        flex: 0 0 48px;
        height: 48px;
        border: 1px solid var(--line);
        border-radius: var(--radius-sm);
        background: transparent;
        color: var(--muted);
        font: inherit;
        cursor: pointer;
        transition: color 0.15s, border-color 0.15s, transform 0.12s var(--ease-out);
    }
    .remove:hover {
        color: var(--no);
        border-color: var(--no);
    }
    .remove:active {
        transform: scale(0.94);
    }
    .add {
        margin-top: 0.5rem;
        border-style: dashed;
    }
</style>
