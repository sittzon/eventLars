<section class="hero thanks">
    <img src="/event.jpg" alt="" width="96" height="96" />
    <h1 class="rise" style="--i:2">Tack för din röst!</h1>
    <a class="btn btn-ghost rise" style="--i:3" href="/">Till startsidan</a>
</section>

<style>
    .thanks {
        margin-top: 4rem;
    }
    img {
        display: block;
        margin: 0 auto 1.5rem;
        border-radius: 50%;
        object-fit: cover;
        box-shadow: 0 0 0 4px var(--surface), 0 0 0 7px var(--yes);
        animation: pop 0.45s var(--ease-pop) both;
    }
    @keyframes pop {
        from { opacity: 0; transform: scale(0.3) rotate(-12deg); }
        to { opacity: 1; transform: none; }
    }
</style>
